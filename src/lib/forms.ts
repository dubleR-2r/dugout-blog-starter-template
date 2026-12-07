// Server-side handling for the site's forms (T83, package S02).
// The browser posts here, never to Make. These helpers check the fields,
// limit how often one IP can post, and forward clean values to Make through
// webhook addresses kept as Worker secrets (never in the page source).

export const EMAIL_RE = /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;
export const TOKEN_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const SOURCES = new Set(['hero', 'pricing', 'sample', 'site']);

type Limiter = { limit: (o: { key: string }) => Promise<{ success: boolean }> };
export type FormEnv = {
	FORM_LIMITER?: Limiter;
	SIGNUP_HOOK?: string;
	CONFIRM_HOOK?: string;
	UNSUB_HOOK?: string;
	UNSUB_REQUEST_HOOK?: string;
	TURNSTILE_SECRET?: string;
};

export function envOf(locals: App.Locals): FormEnv {
	return (locals.runtime?.env ?? {}) as unknown as FormEnv;
}

/** One text value from the form; a repeated field (email[]=...) or a file counts as missing. */
export function field(form: FormData, name: string): string | null {
	const all = form.getAll(name);
	if (all.length !== 1 || typeof all[0] !== 'string') return null;
	return all[0];
}

/** True when the hidden honeypot field has anything in it. */
export function honeypotFilled(form: FormData): boolean {
	return form.getAll('website').some((v) => typeof v !== 'string' || v.trim() !== '');
}

/** At most a few posts per IP per minute (Cloudflare rate-limit binding; nothing stored by us). */
export async function allowed(env: FormEnv, request: Request, bucket: string): Promise<boolean> {
	if (!env.FORM_LIMITER) return true;
	const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
	const { success } = await env.FORM_LIMITER.limit({ key: `${bucket}:${ip}` });
	return success;
}

/** Cloudflare Turnstile check. Fails closed: no secret, no token or no answer = refused. */
export async function humanCheck(env: FormEnv, form: FormData, request: Request): Promise<boolean> {
	const token = field(form, 'cf-turnstile-response');
	if (!env.TURNSTILE_SECRET || !token || token.length > 2048) return false;
	const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
	const ip = request.headers.get('cf-connecting-ip');
	if (ip) body.set('remoteip', ip);
	try {
		const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
		const out = (await res.json()) as { success?: boolean; hostname?: string };
		return out.success === true && (!out.hostname || out.hostname === 'theweekenddugout.com');
	} catch {
		return false;
	}
}

/** Send clean values to a Make webhook. Never throws; returns whether Make accepted it. */
export async function forward(hook: string | undefined, values: Record<string, string>): Promise<boolean> {
	if (!hook) return false;
	try {
		const res = await fetch(hook, {
			method: 'POST',
			body: new URLSearchParams(values),
			redirect: 'manual',
		});
		return res.status < 400;
	} catch {
		return false;
	}
}

/** JS callers (fetch with Accept: application/json) get JSON; plain form posts get a redirect. */
export function reply(request: Request, status: 'ok' | 'invalid' | 'slow' | 'error' | 'bot', to: string): Response {
	const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
	const code = { ok: 200, invalid: 400, slow: 429, error: 502, bot: 403 }[status];
	const headers = { 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' };
	if (wantsJson) {
		return new Response(JSON.stringify({ status, next: to }), {
			status: code,
			headers: { ...headers, 'Content-Type': 'application/json' },
		});
	}
	if (status === 'slow') {
		return new Response('Too many tries from this connection. Please wait a minute and try again.', {
			status: 429,
			headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' },
		});
	}
	if (status === 'bot') {
		return new Response('Please go back, complete the quick check next to the button, and try again.', {
			status: 403,
			headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' },
		});
	}
	if (status === 'error') {
		return new Response('Something went wrong on our side. Please try again in a few minutes, or email rjrts@theweekenddugout.com.', {
			status: 502,
			headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' },
		});
	}
	return new Response(null, { status: 303, headers: { ...headers, Location: to } });
}
