const STEPS = [
  {
    num: "1",
    title: "Pick a track for your goal",
    desc: "Start free or choose a course for students, small businesses, schools, or kids.",
  },
  {
    num: "2",
    title: "Complete guided lessons & check-ins",
    desc: "Watch each lesson in order on your phone or laptop and answer a short check-in.",
  },
  {
    num: "3",
    title: "Earn your verified certificate",
    desc: "Finish with a practical project and a certificate employers or schools can verify.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-b border-stone bg-canvas">
      <div className="mx-auto max-w-[1160px] px-[5vw] py-16 md:px-6 md:py-24">
        <p className="mt-tiny">How It Works</p>
        <h2 className="mt-h2 mt-2">Three simple steps from start to certificate</h2>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.num} className="mt-card p-7">
              <span className="mt-num">{step.num}</span>
              <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-muted">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
