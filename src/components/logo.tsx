'use client';
import Link from 'next/link';

export default function Logo() {
    return (
        <div className="fixed top-6 left-6 z-50">
            <Link href="/" className="no-underline">
                <div className="relative w-96 h-24 bg-white rounded-3xl border-[3px] border-rose-500 flex items-center justify-center">
                    {/* MASHER centered text */}
                    <div className="text-[#001940] text-5xl font-extrabold font-[Figtree] leading-none text-center">
                        MASHER
                    </div>

                    {/* UBC badge at perfect bottom-right corner */}
                    <div className="absolute -bottom-[3px] -right-[3px]">
                        <div className="w-28 h-9 pl-3 pr-6 py-3 bg-white rounded-tl-3xl rounded-br-3xl outline outline-2 outline-offset-[-2px] outline-rose-500 inline-flex justify-center items-center">
                            <div className="w-24 h-12 flex items-center justify-center text-center text-[#009DFF] text-2xl font-bold font-[Figtree] leading-10">
                                UBC
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    );
}
