<svelte:head>
	<title>projects</title>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link
		href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<main
	class="min-h-screen text-white flex flex-col items-center justify-center text-center p-8 selection:bg-[#16e16e] selection:text-black font-['Funnel_Display']"
>
	<h2 class="text-5xl font-['Instrument_Serif'] text-[#16e16e] mb-6">
		hi gng <span class="text-[#ff69b4]">(projects)</span>
	</h2>

	<div class="max-w-xl mx-auto space-y-3 px-4 text-sm md:text-base text-gray-300 text-left">
		<p>
			> this website lmao (svelte + tailwind) <a
				href="https://github.com/leekproof"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			> vnOS (os stuff like C and ASM etc.) <a
				href="https://github.com/leekproof/vnOS"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>> quicksave, cairn, kontentklear, tenquestions, cozycup etc. (svelte + tailwind)</p>
		<p>
			> nimbleGTK (GTKJS) <a
				href="https://github.com/leekproof/NimbleGTK"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			> fahh (linux command and macos command that plays fahh.mp4 haha) <a
				href="https://github.com/leekproof/fahh"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			> serverit - Server Anything. (A python package) <a
				href="https://github.com/leekproof/serverit"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
			|
			<a
				href="https://pypi.org/project/serverit"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">pypi link here</a
			>
		</p>
		<p>
			> tool-llm (MODEL X) - I tried to train an AI model <a
				href="https://github.com/leekproof/tool-llm"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			> tenantApp - Submission for Cyfernode 2026 <a
				href="https://github.com/techsyndicate/Buildout_Cyfernode26"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			> GateAway - Submission for SYNTAX 2026 <a
				href="https://github.com/techsyndicate/syntax-hack-26"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			> Submission for Dynamix 2026 <a
				href="https://github.com/techsyndicate/dynamixwebd"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			> Won Best Hardware - Submission for Byte 2026 <a
				href="https://github.com/techsyndicate/BuildIT-26"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			> <a
				href="https://techsyndicate.us"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">techsyndicate</a
			>
			and
			<a
				href="https://robonexus46.vercel.app/"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">robonexus</a
			> (school)
		</p>
		<p>
			-> a lot of my projects are on my github. <a
				href="https://github.com/leekproof"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">github here</a
			>
		</p>
		<p>
			-> a lot of my projects are also listed at vinculum. <a
				href="https://vncl.xyz"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">link here</a
			>
		</p>
		<p>> i've also done a few courses.</p>
		<p>
			> IBM Skillsbuild - AI Literacy <a
				href="courses/AILiteracy_Badge20261221-20-qwmnb0.pdf"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">cert (pdf) here</a
			>
		</p>
		<p>
			> IBM Skillsbuild - Data Literacy <a
				href="courses/DataLiteracy_Badge20261221-20-gzk4a9.pdf"
				class="text-[#16e16e] hover:underline transition-colors ml-1"
				target="_blank">cert (pdf) here</a
			>
		</p>
	</div>

	<div class="flex flex-wrap justify-center gap-6 text-sm mt-8 font-['Funnel_Display']">
		<a class="text-[#16e16e] transition-colors" data-cursor="HOME" href="/">/</a>
		<a class="text-[#16e16e] transition-colors" data-cursor="ABOUT" href="/about">/about</a>
		<a class="text-[#16e16e] transition-colors" data-cursor="BLOG" href="/blog">/blog</a>
		<a class="transition-colors font-bold text-[#16e16e]" data-cursor="PROJECTS" href="/projects"
			>/projects</a
		>
		<a class="text-[#16e16e] transition-colors" data-cursor=":3" href="/webrings">sillies</a>
		<a class="text-[#16e16e] transition-colors" data-cursor="MISC" href="/misc">/misc</a>
	</div>
</main>
