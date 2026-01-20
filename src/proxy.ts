import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Get super admin emails from environment variable
 * Format: comma-separated list, e.g., "admin@example.com,other@example.com"
 */
function getSuperAdminEmails(): string[] {
    const envEmails = process.env.SUPER_ADMIN_EMAILS || '';
    return envEmails.split(',').map(e => e.trim()).filter(Boolean);
}

/**
 * Check if email belongs to a super admin
 * Only emails explicitly listed in SUPER_ADMIN_EMAILS env var are allowed
 */
function isSuperAdmin(email: string | undefined): boolean {
    if (!email) return false;
    const superAdminEmails = getSuperAdminEmails();
    return superAdminEmails.includes(email);
}

export async function proxy(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return request.cookies.get(name)?.value;
                },
                set(name: string, value: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value,
                        ...options,
                    });
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    });
                    response.cookies.set({
                        name,
                        value,
                        ...options,
                    });
                },
                remove(name: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value: '',
                        ...options,
                    });
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    });
                    response.cookies.set({
                        name,
                        value: '',
                        ...options,
                    });
                },
            },
        }
    );

    const { data: { session } } = await supabase.auth.getSession();

    const url = request.nextUrl.clone();
    const isDashboard = url.pathname.startsWith('/dashboard');
    const isAdmin = url.pathname.startsWith('/admin');
    const isMyTravels = url.pathname.startsWith('/my-travels');

    // 1. Redirect if no session
    // IMPORTANT: Exclude login/register pages to prevent redirect loops
    const isLoginPage = url.pathname === '/dashboard/login';
    const isRegisterPage = url.pathname === '/dashboard/register';

    if (!session) {
        if (isAdmin) {
            url.pathname = '/dashboard/login';
            return NextResponse.redirect(url);
        }
        if (isDashboard && !isLoginPage && !isRegisterPage) {
            url.pathname = '/dashboard/login';
            return NextResponse.redirect(url);
        }
        if (isMyTravels) {
            url.pathname = '/auth';
            return NextResponse.redirect(url);
        }
        return response;
    }

    // 2. Status Check (Pending Approval)
    const status = session.user.user_metadata?.status;
    const role = session.user.user_metadata?.role;

    if (status === 'pending' && (isDashboard || isAdmin)) {
        if (url.pathname !== '/dashboard/login') {
            url.pathname = '/dashboard/login';
            url.searchParams.set('status', 'pending');
            return NextResponse.redirect(url);
        }
    }

    // 3. Root Dashboard Redirection
    if (url.pathname === '/dashboard') {
        if (isSuperAdmin(session.user.email)) {
            url.pathname = '/admin';
            return NextResponse.redirect(url);
        }

        if (role !== 'partner') {
            url.pathname = '/my-travels';
            return NextResponse.redirect(url);
        }
    }

    // 4. Admin Protection
    if (isAdmin) {
        if (!isSuperAdmin(session.user.email)) {
            url.pathname = '/';
            return NextResponse.redirect(url);
        }
    }

    return response;
}

export const config = {
    matcher: ['/dashboard/:path*', '/admin/:path*', '/my-travels/:path*'],
};
