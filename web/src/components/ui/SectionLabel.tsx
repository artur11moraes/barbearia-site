/** Small brass "eyebrow" label with a rule, used above every section heading. */
export function SectionLabel({ children }: { children: string }) {
  return (
    <h3 className="font-sans text-label-caps text-brass-accent mb-12 flex items-center space-x-4">
      <span className="w-8 h-px bg-brass-accent" />
      <span>{children}</span>
    </h3>
  );
}
