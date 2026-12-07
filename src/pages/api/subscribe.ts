import type { APIRoute } from 'astro';
import { EMAIL_RE, SOURCES, allowed, envOf, field, forward, honeypotFilled, humanCheck, reply } from '../../lib/forms';

export const prerender = false;

// Sign-up form -> checks -> Make "Dugout Signup" (pending record + one confirm email).
export const POST: APIRoute = async ({ request, locals }) => {
	const env = envOf(locals);
	if (!(await allowed(env, request, 'signup'))) return reply(request, 'slow', '/welcome');
	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return reply(request, 'invalid', '/');
	}
	// Bots that fill the hidden field are told "ok" and nothing is sent.
	if (honeypotFilled(form)) return reply(request, 'ok', '/welcome');
	const email = (field(form, 'email') ?? '').trim().toLowerCase();
	const source = field(form, 'source') ?? '';
	if (email.length > 254 || !EMAIL_RE.test(email) || !SOURCES.has(source)) {
		return reply(request, 'invalid', '/');
	}
	if (!(await humanCheck(env, form, request))) return reply(request, 'bot', '/');
	const ok = await forward(env.SIGNUP_HOOK, { email, source });
	return reply(request, ok ? 'ok' : 'error', '/welcome');
};
