const icon = (d: string) =>
  function Icon() {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    );
  };

export const HomeIcon = icon("M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z");
export const PlusIcon = icon("M12 8v8M8 12h8M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z");
export const LinkIcon = icon("M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7l1-1");
export const PulseIcon = icon("M3 12h4l3 8 4-16 3 8h4");
export const BookIcon = icon("M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a1 1 0 0 0 1 1h14v-3");
export const JarIcon = icon("M8 4h8M7 8h10l-1 11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1zM10 13h4");
export const ClockIcon = icon("M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z");
export const SendIcon = icon("M21 3 3 10.5l7 3.5 3.5 7zM10 14l5-5");
export const BackIcon = icon("M9 7 4 12l5 5M4 12h11a5 5 0 0 1 5 5");
