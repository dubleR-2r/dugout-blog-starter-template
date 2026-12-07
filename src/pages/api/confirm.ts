import type { APIRoute } from 'astro';
import { TOKEN_RE, allowed, envOf, field, forward, honeypotFilled, reply } from '../../lib/forms';

export const prerender = false;

// /confirm page button -> Make "Dugout Confirm" (pending -> free, welcome email).
export const POST: APIRoute = async ({ request, locals }) => {
	const env = envOf(locals);
	if (!(await allowed(env, request, 'confirm'))) return reply(request, 'slow', '/welcome?c=1');
	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return reply(request, 'invalid', '/welcome?c=1');
	}
	const token = (field(form, 'token') ?? '').trim().toLowerCase();
	// A bad or reused link lands on the same page: no clue for anyone guessing tokens.
	if (honeypotFilled(form) || !TOKEN_RE.test(token)) return reply(request, 'ok', '/welcome?c=1');
	const ok = await forward(env.CONFIRM_HOOK, { token });
	return reply(request, ok ? 'ok' : 'error', '/welcome?c=1');
};
