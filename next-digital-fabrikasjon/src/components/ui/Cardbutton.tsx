import { PropsWithChildren } from 'react';

interface CardButtonProps extends PropsWithChildren {
  onClick?: () => void;
  icon?: string;
}

export default function CardButton({ children, onClick, icon }: CardButtonProps) {
  return (
    <button
      onClick={onClick}
      className="relative overflow-hidden w-[300px] h-[180px] sm:w-[400px] sm:h-[250px]
                 rounded-[40px] bg-[#488B90]
                 shadow-[0px_5px_20px_0px_#00000040]
                 hover:shadow-[0px_8px_24px_0px_#00000050]
                 transition-transform duration-200 hover:-translate-y-0.5
                 grid place-items-center text-center
                 uppercase tracking-wide text-xl sm:text-[30px] font-bold
                 hover:bg-[#214C50] text-white select-none"
    >
      {icon && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={icon}
          alt=""
          aria-hidden="true"
          className="absolute top-[60%] left-1/2 -translate-x-1/2 -translate-y-3/10 w-[270px] h-auto opacity-100 pointer-events-none select-none"
        />
      )}
      <div className="relative z-10 leading-tight">{children}</div>
    </button>
  );
}
