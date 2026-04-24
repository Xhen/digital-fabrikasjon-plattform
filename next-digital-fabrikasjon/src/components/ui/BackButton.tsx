'use client'
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useTranslation } from "@/providers/LanguageProvider";

export default function BackButton({ children }: { children?: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();

  function goUp() {
    const segments = pathname?.replace(/\/$/, '').split('/') ?? []
    if (segments.length > 1) {
      router.push(segments.slice(0, -1).join('/') || '/')
    } else {
      router.push('/')
    }
  }

  return (
    <button
      onClick={goUp}
      aria-label={t('common.back')}
      className="flex items-center justify-center w-14 h-14 rounded-full bg-[#E69138] shadow-md hover:bg-[#FF9E38] transition mt-5"
    >
      <Image
        src="/icons/back-button.png"
        alt=""
        width={28}
        height={28}
      />
      {children && <div className="leading-tight">{children}</div>}
    </button>
  );
}
