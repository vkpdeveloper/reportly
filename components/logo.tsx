import Image from "next/image";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-[17px] leading-none font-semibold tracking-tight text-ink">
      <Image src="/icon.svg" alt="" width={22} height={22} />
      Reportly
    </span>
  );
}
