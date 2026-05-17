import Image from "next/image";

const ACCEPTED_CARDS = [
  { src: "/assets/cards/amex.svg", label: "American Express" },
  { src: "/assets/cards/visa.svg", label: "Visa" },
  { src: "/assets/cards/mastercard.svg", label: "Mastercard" },
  { src: "/assets/cards/maestro.svg", label: "Maestro" },
  { src: "/assets/cards/diners.svg", label: "Diners Club" },
  { src: "/assets/cards/discover.svg", label: "Discover" },
];

export function AcceptedCards() {
  return (
    <div className="flex flex-col items-center gap-3 bg-neutral-100 p-4">
      <span className="text-eyebrow uppercase tracking-[0.2px] text-muted">
        Accepted credit cards
      </span>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {ACCEPTED_CARDS.map((card) => (
          <Image
            key={card.src}
            src={card.src}
            alt={card.label}
            width={40}
            height={40}
            className="shrink-0 object-contain"
          />
        ))}
      </div>
    </div>
  );
}
