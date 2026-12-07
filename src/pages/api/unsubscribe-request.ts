import type { APIRoute } from 'astro';
import { EMAIL_RE, allowed, envOf, field, forward, honeypotFilled, humanCheck, reply } from '../../lib/forms';

export const prerender = false;

// Unsubscribe page form (address typed in) -> Make "Dugout Unsubscribe Request",
// which emails that address a link. Nothing is changed until the link is clicked.
export const POST: APIRoute = async ({ request, locals }) => {
	const env = envOf(locals);
	if (!(await allowed(env, request, 'unsubreq'))) return reply(request, 'slow', '/unsubscribe?sent=1');
	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return reply(request, 'invalid', '/unsubscribe');
	}
	if (honeypotFilled(form)) return reply(request, 'ok', '/unsubscribe?sent=1');
	const email = (field(form, 'email') ?? '').trim().toLowerCase();
	if (email.length > 254 || !EMAIL_RE.test(email)) return reply(request, 'invalid', '/unsubscribe');
	if (!(await humanCheck(env, form, request))) return reply(request, 'bot', '/unsubscribe');
	const ok = await forward(env.UNSUB_REQUEST_HOOK, { email });
	return reply(request, ok ? 'ok' : 'error', '/unsubscribe?sent=1');
};
