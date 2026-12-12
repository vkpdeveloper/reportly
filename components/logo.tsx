import Image from "next/image";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-[21px] leading-none font-semibold tracking-tight text-ink">
      <Image src="/icon.svg" alt="" width={28} height={28} />
      Reportly
    </span>
  );
}
