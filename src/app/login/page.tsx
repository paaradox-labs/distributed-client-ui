'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import Image from 'next/image';
import { Suspense, useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { LoaderCircle } from 'lucide-react';
import login from '@/lib/actions/login';
import { useRouter, useSearchParams } from 'next/navigation';
import { sanitizeReturnTo } from '@/lib/safeRedirect';

const SubmitButton = () => {
    const { pending } = useFormStatus();
    return (
        <Button>
            {pending ? (
                <div className="flex items-center gap-2">
                    <LoaderCircle className="animate-spin" />
                    <span>Please wait</span>
                </div>
            ) : (
                'Login'
            )}
        </Button>
    );
};

const LoginForm = () => {



    type LoginState = { type: string; message: unknown } | null;
    const initialState: LoginState = null;

    const [state, formAction] = useActionState(login, initialState);

    const router = useRouter()
    const searchParams = useSearchParams()
    const returnTo = sanitizeReturnTo(searchParams.get('returnTo'))

    useEffect(() => {
        if(state?.type === "success") {
            router.refresh()
            router.push(returnTo)
        }
    },[router, state, returnTo])

    return (
        <div className="w-full lg:grid lg:min-h-[600px] lg:grid-cols-2 xl:min-h-[800px]">
            <div className="flex items-center justify-center py-12">
                <div className="mx-auto grid w-[350px] gap-6">
                    <div className="grid gap-2 text-center">
                        <h1 className="text-3xl font-bold">Login</h1>
                        <p className="text-balance text-muted-foreground">
                            Enter your email below to login to your account
                        </p>
                    </div>
                    <form
                    action={formAction}
                    >
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="m@example.com"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    <Link
                                        href="/forgot-password"
                                        className="ml-auto inline-block text-sm underline">
                                        Forgot your password?
                                    </Link>
                                </div>
                                <Input id="password" name="password" type="password" required />
                                <p aria-live="polite" className={`${state?.type === "error" ? "text-red-500" : "text-green-500"}`}>
                            {state?.message}
                        </p>
                            </div>
                            <SubmitButton 
                            />
                        </div>
                    </form>
                    <div className="mt-4 text-center text-sm">
                        Don&apos;t have an account?{' '}
                        <Link href="/register" className="underline">
                            Sign up
                        </Link>
                    </div>
                </div>
            </div>
            <div className="hidden bg-muted lg:block">
                <Image
                    src="/image.png"
                    width={1920}
                    height={1080}
                    style={{ objectFit: 'cover' }}
                    alt="Image"
                    className="h-screen"
                />
            </div>
        </div>
    );
};

const LoginPage = () => {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <LoginForm />
        </Suspense>
    );
};

export default LoginPage;