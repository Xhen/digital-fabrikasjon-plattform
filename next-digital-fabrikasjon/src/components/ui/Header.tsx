'use client';

import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useContext, useState, useRef, useEffect } from 'react';
import BackButton from './BackButton';
import OrganizationSelect from './OrganizationSelect';
import HeaderMenu from './HeaderMenu';
import { ROOT_PAGES, isInstitutionSelectable } from '@/lib/constants/routes';
import { OrganizationContext } from '@/providers/OrganizationProvider';
import { useLanguage } from '@/providers/LanguageProvider';

const LOCALES = [
  { value: 'no', label: 'Norsk', flag: '/icons/flag_of_norway.svg' },
  { value: 'en', label: 'English', flag: '/icons/flag_united_kingdom.svg' },
] as const;

interface HeaderProps {
    title?: string;
    heroImage?: { url: string; bgColor?: string }
    bgColor?: string
}

export default function Header({ title = '', heroImage, bgColor }: HeaderProps) {
    const pathname: string | null = usePathname();
    const router = useRouter();
    const showBackButton = pathname ? !ROOT_PAGES.includes(pathname) : false;
    const orgCtx = useContext(OrganizationContext);
    const { locale, setLocale } = useLanguage();
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
                setOpen(false);
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const current = LOCALES.find(l => l.value === locale) ?? LOCALES[0];

    return (
        <header
            className="mb-6 sm:mb-10 w-full pl-6 sm:pl-10 text-left grid grid-cols-3 grid-rows-2 gap-0 pb-5 relative overflow-hidden"
            style={{ backgroundColor: heroImage?.bgColor ?? bgColor ?? '#FFE8C2' }}
        >
            {heroImage && (
                <>
                    {/* Image on the right ~40% */}
                    <div className="absolute right-0 top-0 h-full w-2/5 pointer-events-none">
                        <Image
                            src={heroImage.url}
                            alt=""
                            fill
                            className="object-cover object-center"
                            sizes="40vw"
                            priority
                        />
                        {/* Gradient blend from bg color into the image */}
                        <div
                            className="absolute inset-y-0 left-0 w-2/3"
                            style={{ background: `linear-gradient(to right, ${heroImage.bgColor ?? '#FFE8C2'}, transparent)` }}
                        />
                    </div>
                </>
            )}
            {/* Venstre kolonne rad 1: Logo + org-navn/select */}
            <div className="col-start-1 row-start-1 relative z-10">
                <h1
                    onClick={() => router.push('/')}
                    className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#E69138] mt-6 cursor-pointer select-none flex items-center gap-2"
                >
                    SmartMaking
                    <Image
                        src="/SmartMakingIkon.png"
                        alt="SmartMaking ikon"
                        width={40}
                        height={40}
                        className="object-contain mt-1"
                    />
                </h1>

                {isInstitutionSelectable(pathname) ? (
                    <OrganizationSelect showButton={false} />
                ) : orgCtx ? (
                    <p className="mt-1 text-sm font-semibold text-[#214C50]">
                        {orgCtx.organization.name}
                    </p>
                ) : null}
            </div>

            {/* Venstre kolonne rad 2: Tilbakeknapp – sentrert i cellen */}
            {showBackButton && (
                <div className="col-start-1 row-start-2 flex items-center justify-center sm:justify-start relative z-10">
                    <BackButton />
                </div>
            )}

            {/* Midten rad 2: Stor tittel – sentrert i cellen */}
            <div className="col-start-2 row-start-2 flex items-center justify-center relative z-10">
                <h2 className="text-2xl sm:text-4xl lg:text-[40px] font-normal text-center">
                    {title}
                </h2>
            </div>

            {/* Høyre kolonne: Språkvalg + burgermeny */}
            <div className="col-start-3 row-start-1 flex justify-end items-center gap-3 pr-6 sm:pr-10 pt-6 relative z-10">
                <div ref={dropdownRef} className="relative">
                    <button
                        onClick={() => setOpen(o => !o)}
                        className="flex items-center gap-2 bg-transparent border-none text-sm font-semibold text-black cursor-pointer focus:outline-none select-none"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={current.flag} alt={current.label} className="w-6 h-4 object-cover rounded-sm" />
                        {current.label}
                        <span className="text-xs">▽</span>
                    </button>
                    {open && (
                        <div className="absolute right-0 mt-1 bg-white rounded-lg shadow-lg overflow-hidden z-50 min-w-[120px]">
                            {LOCALES.map(l => (
                                <button
                                    key={l.value}
                                    onClick={() => { setLocale(l.value as 'no' | 'en'); router.refresh(); setOpen(false); }}
                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm font-semibold text-black hover:bg-gray-100 select-none"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={l.flag} alt={l.label} className="w-6 h-4 object-cover rounded-sm" />
                                    {l.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <HeaderMenu />
            </div>
        </header>
    );
}
