import type { APIRoute } from 'astro';
import { TOKEN_RE, allowed, envOf, field, forward, honeypotFilled, reply } from '../../lib/forms';

export const prerender = false;

// "Yes, unsubscribe me" button (link from an issue or the request email) -> Make "Dugout Unsubscribe".
export const POST: APIRoute = async ({ request, locals }) => {
	const env = envOf(locals);
	if (!(await allowed(env, request, 'unsub'))) return reply(request, 'slow', '/unsubscribe?done=1');
	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return reply(request, 'invalid', '/unsubscribe?done=1');
	}
	const token = (field(form, 'token') ?? '').trim().toLowerCase();
	if (honeypotFilled(form) || !TOKEN_RE.test(token)) return reply(request, 'ok', '/unsubscribe?done=1');
	const ok = await forward(env.UNSUB_HOOK, { token });
	return reply(request, ok ? 'ok' : 'error', '/unsubscribe?done=1');
};
