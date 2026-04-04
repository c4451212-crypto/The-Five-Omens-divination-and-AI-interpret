function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-10 border-l-[3px] border-cinnabar/80 pl-4 font-serif text-lg font-semibold tracking-wide text-ink first:mt-0 sm:text-xl">
      {children}
    </h2>
  );
}

function P({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={['mt-4 text-[15px] leading-[1.85] text-ink/85 sm:text-base', className].filter(Boolean).join(' ')}
    >
      {children}
    </p>
  );
}

export function ProfilePage() {
  return (
    <div className="pb-12">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 text-center sm:mb-10">
          <h1 className="font-serif text-[1.65rem] font-bold leading-tight tracking-tight text-ink sm:text-3xl">
            五兆
          </h1>
          <p className="mt-3 text-sm text-ink/55">来龙去脉与使用说明</p>
          <div className="mx-auto mt-6 h-px w-14 bg-gradient-to-r from-transparent via-cinnabar/50 to-transparent" />
        </header>

        <article className="rounded-2xl border border-ink/10 bg-white/75 px-5 py-8 shadow-[0_1px_0_rgba(26,26,26,0.04)] backdrop-blur-sm sm:px-9 sm:py-10">
          <SectionTitle>五兆的来龙去脉</SectionTitle>
          <P>
            五兆上承上古商周龟卜之「兆象」，自汉至隋，以《周易》为代表的易占逐渐成为主流。
            至唐代，占卜体系被制度化整理，《唐六典》中记载：「一曰龟，二曰兆，三曰易，四曰式」，而在《旧唐书》中，「兆」被进一步明确为「五兆」。
          </P>
          <P>
            唐初有令，除龟、易、五兆外，其余皆归为「杂占」。 由此，五兆成为唐代「制度化占卜体系」的组成部分。
          </P>

          <SectionTitle>失传与再现</SectionTitle>
          <P>
            唐宋之后，五兆逐渐淡出主流体系。或许是推演过程繁复，依赖算筹与多轮运算、学习与掌握成本较高，逐步被更为简洁、易传播的术数体系所替代。此后，元明清以易占为核心的体系，以及六壬、奇门等方法逐渐占据主流位置。
          </P>
          <P>
            直到近现代，随着敦煌文献的出土，如《五兆经法要诀》《五兆要诀略残卷》，相关方法得以部分复原。但由于资料残缺，五兆至今仍处于「可考而难全」的状态。
          </P>

          <SectionTitle>方法与理解</SectionTitle>
          <P>与依赖直觉取象的占法不同，五兆更接近一种基于规则的推演方式：</P>
          <P>通过算筹分组与运算，归纳至五行结构，再生成对应之「象」，以此对问题进行判断。</P>
          <P>
            它既包含随机性，也依赖解释。
            <br />
            既不是纯粹的计算，也并非完全的感应。
          </P>
          <blockquote className="mt-6 border-l-2 border-ink/15 bg-paper/80 py-3 pl-4 pr-2 text-[15px] italic leading-[1.85] text-ink/75 sm:text-base">
            可以将其理解为一种——
            <br />
            <span className="not-italic font-medium text-ink">以结构承载不确定性的认知方法。</span>
          </blockquote>

          <SectionTitle>本工具的缘起</SectionTitle>
          <P>
            五兆在当代流传极少，相关排盘工具亦较为罕见。
            早期学习过程中，需手动推演与画盘，过程繁琐且不易复盘。
          </P>
          <P>
            2023 年末至 2024 年初，随着AI逻辑推理逐步成熟，借助 AI 的逻辑能力补全鄙人Excel公式手敲的懒惰，对排盘流程进行了整理与公式化处理，完成了五兆排盘的初步版本（1.0Excel版）。随后逐步补充神煞与基础批语，使其具备基本自动化和参考性。
          </P>
          <P>在此过程中，也得益于同道之间的交流与修正。</P>

          <SectionTitle>从推演到使用</SectionTitle>
          <P>
            随着vibe coding的成熟，遂以此为实操项目，接入ai解读，让原本需要人工提取信息、揣摩、解读的程序小白化。
          </P>
          <P>
            由于考虑token成本及工具性质红线，控制输出篇幅，以保证信息密度与可读性，目前2.0保持小白可用，圈友方便起盘、批语自便参考的水平，保留一定开放空间，供使用者自行理解与延展。
          </P>
          <P>
            因此，它既可以作为入门工具使用，
            <br />
            也可以作为参考框架，辅助已有经验者进行判断。
          </P>

          <SectionTitle>使用方式的提示</SectionTitle>
          <P>五兆并不直接给出结论，而是呈现一种结构与可能性。</P>
          <P>
            它更接近一种「外化思考」的过程：
            <br />
            将问题放入其中，通过结果与解释，反观自身的判断路径。
          </P>
          <P className="text-ink/80">
            在不确定之中提供参考，
            <br />
            而非替代决定。
          </P>
        </article>

        <footer className="mt-10 border-t border-ink/10 pt-6 text-center text-xs tracking-wide text-ink/45">
          更多功能开发中…
        </footer>
      </div>
    </div>
  );
}
