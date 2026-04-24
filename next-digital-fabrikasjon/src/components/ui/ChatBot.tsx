'use client'

interface ChatBotProps {
  onClick?: () => void;
  icon?: string;
}

export default function ChatBot({ onClick, icon = '/icons/chat_bot_icon.svg' }: ChatBotProps) {
  return (
    <button
      onClick={onClick}
      aria-label="Chat"
      className="fixed bottom-8 right-8 w-[90px] h-[90px] rounded-full bg-[#C2D8DA]
                 shadow-[0px_5px_20px_0px_#00000040]
                 hover:bg-[#a8c4c7] transition-colors duration-200
                 flex items-center justify-center"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon} alt="" aria-hidden="true" className="w-[54px] h-[54px] object-contain" />
    </button>
  )
}
