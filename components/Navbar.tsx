"use client"
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs'
import Link from 'next/link'

const Navbar = () => {
    const { isSignedIn } = useUser()
    return (
        <div className='flex h-20 justify-around items-center'>
            <Link href={'/'} className='text-2xl font-bold text-zinc-700'>Logo</Link>
            <ul className='flex gap-4'>
                <li><Link href={"/"}>Home</Link></li>
                <li><Link href={"/"}>About</Link></li>
                {isSignedIn ? <li><Link href={"/create"}>Create</Link></li> : <SignUpButton>Login</SignUpButton>}
            </ul>
            <div>
                <SignedOut>
                    <SignInButton>
                        <button className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer">
                            Sign In
                        </button>
                    </SignInButton>
                </SignedOut>
                <SignedIn>
                    <UserButton />
                </SignedIn>
            </div>
        </div>
    )
}

export default Navbar
