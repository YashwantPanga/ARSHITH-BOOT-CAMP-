import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal, RevealText } from './ui';
import LoopVideo from './LoopVideo';

export default function CtaSection({ onExploreClick }) {
  return (
    <section className="py-16 md:py-24 bg-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="relative overflow-hidden rounded-[20px] bg-forest text-white shadow-[0_30px_60px_-34px_rgba(1,58,43,.7)]">
          <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
          <div className="relative grid xl:grid-cols-[1fr_1.15fr] xl:items-stretch">
            <div className="p-7 sm:p-12 lg:p-14 xl:self-center">
              <p className="font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-[#BCD1C6]">Ready to begin?</p>
              <RevealText as="h2" className="mt-3 text-3xl sm:text-[38px] font-semibold leading-tight text-ivory">Start today. Finish with a certificate that proves it.</RevealText>
              <p className="mt-4 text-brand-100 max-w-md">Practical courses, real assessments and a certificate with your exact score and a unique ID employers can verify online.</p>
              <button onClick={onExploreClick} className="btn font-display !rounded-md bg-ivory text-forest text-[15.5px] hover:bg-white mt-8 px-7 py-3.5 group">
                Choose your course <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            {/* Below the text: the full 16:9 frame on phones, a wide band on tablets. Beside the text from xl.
                The position keeps both the hand and the word CODING inside the frame. */}
            <div className="relative overflow-hidden bg-[#05081a] aspect-video md:aspect-[21/9] xl:aspect-auto xl:min-h-[26rem] xl:[clip-path:polygon(11%_0,100%_0,100%_100%,0_100%)]">
              <LoopVideo src="/videos/coding-hand.mp4" smallSrc="/videos/coding-hand-small.mp4" poster="/videos/coding-hand.webp" label="A robotic hand holding glowing coding icons beside the word Coding"
                className="absolute inset-0 block w-full h-full object-cover object-center xl:object-[70%_50%]" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
