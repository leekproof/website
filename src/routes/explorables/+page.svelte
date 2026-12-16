<script>
	const chapters = [
		{ caption: 'Why is focusing so hard?', scene: 'intro', event: 'empty' },
		{ caption: 'Imagine this.', scene: 'intro', event: 'empty' },
		{ caption: 'A box pops into existence.', scene: 'box', event: 'spawn-box' },
		{ caption: 'Inside it, we have ten balls.', scene: 'balls', event: 'spawn-balls' },
		{ caption: 'And they are bouncing. In a box.', scene: 'balls', event: 'start-physics' },
		{
			caption: 'We want them to stop moving so we can focus. But they don’t stop instantly.',
			scene: 'settling',
			event: 'settling'
		},
		{
			caption: 'Slowly, the bouncing gets smaller. The movement becomes quieter.',
			scene: 'settled',
			event: 'settled'
		},
		{
			caption:
				'Now you try. Add more balls, and toggle whether you’re carrying another mental task.',
			scene: 'practice',
			event: 'practice',
			interactive: true
		},
		{ caption: 'All done? Great. Let’s add a distraction.', scene: 'settled', event: 'settled' },
		{ caption: 'The balls have settled. Everything is quiet.', scene: 'quiet', event: 'quiet' },
		{ caption: 'Suddenly, a red ball appears.', scene: 'red', event: 'spawn-red' },
		{
			caption:
				'The others start to wobble. It could be a notification, a sound, or a random thought.',
			scene: 'red',
			event: 'red'
		},
		{
			caption: 'Let’s see what happens if you give the distraction your attention.',
			scene: 'tempt',
			event: 'tempt'
		},
		{
			caption: 'It gets brighter. It bounces harder. And it knocks everything else around.',
			scene: 'chaos',
			event: 'chaos'
		},
		{ caption: 'STOP!', scene: 'stop', event: 'stop' },
		{
			caption: 'Now let’s see what happens if you don’t follow it.',
			scene: 'resist',
			event: 'resist'
		},
		{
			caption: 'The distraction fades back into the background. The other balls settle again.',
			scene: 'settled',
			event: 'settled'
		},
		{
			caption:
				'Now it’s your turn. Change the number of balls and try adding or ignoring distractions.',
			scene: 'finalPractice',
			event: 'finalPractice',
			interactive: true
		},
		{ caption: 'THANK YOU for interacting. Hope it was fun!', scene: 'thanks', event: 'thanks' }
	];

	const palette = ['#D9BD70', '#7899B5', '#E2D4A8', '#91A9B9', '#C5B17D'];

	let chapterIndex = $state(0);
	let audioError = $state(false);
	let playing = $state(false);

	let balls = $state(10);
	let mentalTask = $state(false);
	let distraction = $state(false);
	let gaveIn = $state(false);
	let userHasInteracted = $state(false);
	let experienceStarted = $state(false);

	let visualEvent = $state('empty');

	let audio;
	let canvas = $state(null);
	let audioTimer = null;
	let audioGeneration = 0;

	let current = $derived(chapters[chapterIndex]);
	let scene = $derived(current.scene);
	let caption = $derived(current.caption);
	let waitingForInteraction = $derived(!!current.interactive);

	let ballCount = $derived(Math.min(32, Math.max(4, Number(balls) + (mentalTask ? 5 : 0))));

	let boxVisible = $derived(visualEvent !== 'empty');

	let isCalm = $derived(['settled', 'quiet', 'resist', 'thanks', 'yoga'].includes(scene));
	let isChaos = $derived(visualEvent === 'chaos' || (visualEvent === 'tempt' && gaveIn));

	function clearAudioTimer() {
		if (audioTimer !== null) {
			window.clearTimeout(audioTimer);
			audioTimer = null;
		}
	}

	function stopAudio() {
		audioGeneration++;
		clearAudioTimer();
		if (audio) audio.pause();
		playing = false;
	}

	function triggerVisual(index) {
		const event = chapters[index].event;
		visualEvent = event;

		if (event === 'tempt') gaveIn = false;

		if (event === 'practice' || event === 'finalPractice') {
			userHasInteracted = false;
		}
	}

	function playClip(index) {
		triggerVisual(index);

		if (!audio || chapters[index].interactive) {
			playing = false;
			return;
		}

		stopAudio();
		const generation = audioGeneration;
		audioError = false;

		audio.src = `/audio/${index + 1}.mp3`;
		audio.currentTime = 0;

		audio
			.play()
			.then(() => {
				if (generation === audioGeneration) playing = true;
			})
			.catch(() => {
				if (generation === audioGeneration) {
					playing = false;
					audioError = true;
				}
			});
	}

	function goTo(index) {
		if (index < 0 || index >= chapters.length) return;

		stopAudio();
		chapterIndex = index;
		gaveIn = false;
		distraction = false;

		if (chapters[index].interactive) userHasInteracted = false;

		playClip(index);
	}

	function next() {
		if (
			(waitingForInteraction && !userHasInteracted) ||
			(chapterIndex === 14 && !userHasInteracted)
		)
			return;

		if (chapterIndex === 14 && !gaveIn) {
			goTo(17);
			return;
		}

		if (chapterIndex === chapters.length - 1) {
			userHasInteracted = false;
			goTo(0);
			return;
		}

		goTo(chapterIndex + 1);
	}

	function onAudioEnded() {
		playing = false;

		if (waitingForInteraction || chapterIndex === 14 || chapterIndex >= chapters.length - 1) return;

		const finishedIndex = chapterIndex;

		audioTimer = window.setTimeout(() => {
			audioTimer = null;
			if (chapterIndex === finishedIndex && !waitingForInteraction) next();
		}, 600);
	}

	function startExperience() {
		experienceStarted = true;
		userHasInteracted = true;
		playClip(0);
	}

	function finishExperiment() {
		userHasInteracted = true;
	}

	function ignoreDistraction() {
		distraction = false;
		gaveIn = false;
		visualEvent = 'resist';
		userHasInteracted = true;
	}

	function giveInToDistraction() {
		gaveIn = true;
		distraction = true;
		visualEvent = 'chaos';
		userHasInteracted = true;
	}

	function toggleAudio() {
		if (!audio) return;

		if (audio.paused) {
			audio
				.play()
				.then(() => {
					playing = true;
					audioError = false;
				})
				.catch(() => {
					playing = false;
					audioError = true;
				});
		} else {
			audio.pause();
			playing = false;
		}
	}

	// --------------------------------------------------
	// PHYSICS SIMULATION
	// --------------------------------------------------

	$effect(() => {
		if (!canvas) return;

		const ctx = canvas.getContext('2d');

		let width = 0;
		let height = 0;
		let dpr = 1;
		let animationFrame;
		let lastTime = 0;

		let particles = [];
		let redParticle = null;
		let previousEvent = '';

		let spawnAccumulator = 0;
		let redOpacity = 0;
		let chaosEnergy = 0;

		const random = (min, max) => Math.random() * (max - min) + min;

		function createParticle(index) {
			const radius = random(8, 13);

			return {
				x: random(radius + 10, Math.max(radius + 10, width - radius - 10)),
				y: random(radius + 10, Math.max(radius + 10, height * 0.7)),
				vx: random(-130, 130),
				vy: random(-100, 100),
				r: radius,
				mass: radius * radius,
				color: palette[index % palette.length]
			};
		}

		function createRedParticle() {
			return {
				x: width * 0.75,
				y: height * 0.15,
				vx: -850,
				vy: 650,
				r: 18,
				mass: 650,
				color: '#C96E67'
			};
		}

		function resize() {
			const rect = canvas.getBoundingClientRect();

			width = rect.width;
			height = rect.height;
			dpr = Math.min(window.devicePixelRatio || 1, 2);

			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);

			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			particles.forEach((p) => {
				p.x = Math.min(Math.max(p.x, p.r), width - p.r);
				p.y = Math.min(Math.max(p.y, p.r), height - p.r);
			});

			if (redParticle) {
				redParticle.x = Math.min(Math.max(redParticle.x, redParticle.r), width - redParticle.r);
				redParticle.y = Math.min(Math.max(redParticle.y, redParticle.r), height - redParticle.r);
			}
		}

		function resolveCollision(a, b, restitution) {
			const dx = b.x - a.x;
			const dy = b.y - a.y;

			const distance = Math.hypot(dx, dy);
			const minDistance = a.r + b.r;

			if (distance === 0 || distance >= minDistance) return;

			const nx = dx / distance;
			const ny = dy / distance;
			const overlap = minDistance - distance;

			const totalMass = a.mass + b.mass;

			a.x -= nx * overlap * (b.mass / totalMass);
			a.y -= ny * overlap * (b.mass / totalMass);

			b.x += nx * overlap * (a.mass / totalMass);
			b.y += ny * overlap * (a.mass / totalMass);

			const rvx = b.vx - a.vx;
			const rvy = b.vy - a.vy;

			const velocityAlongNormal = rvx * nx + rvy * ny;

			if (velocityAlongNormal > 0) return;

			const impulse = (-(1 + restitution) * velocityAlongNormal) / (1 / a.mass + 1 / b.mass);

			const impulseX = impulse * nx;
			const impulseY = impulse * ny;

			a.vx -= impulseX / a.mass;
			a.vy -= impulseY / a.mass;

			b.vx += impulseX / b.mass;
			b.vy += impulseY / b.mass;
		}

		function updateParticle(p, dt, restitution, gravity, chaos) {
			p.vy += gravity * dt;

			if (chaos) {
				// Continuous energy injection.
				p.vx += random(-420, 420) * dt;
				p.vy += random(-350, 350) * dt;
			}

			p.x += p.vx * dt;
			p.y += p.vy * dt;

			if (p.x - p.r < 0) {
				p.x = p.r;
				p.vx = Math.abs(p.vx) * restitution;
			}

			if (p.x + p.r > width) {
				p.x = width - p.r;
				p.vx = -Math.abs(p.vx) * restitution;
			}

			if (p.y - p.r < 0) {
				p.y = p.r;
				p.vy = Math.abs(p.vy) * restitution;
			}

			if (p.y + p.r > height) {
				p.y = height - p.r;
				p.vy = -Math.abs(p.vy) * restitution;
				p.vx *= chaos ? 0.999 : 0.985;

				if (!chaos && Math.abs(p.vy) < 8) p.vy = 0;
			}
		}

		function drawParticle(p, alpha = 1) {
			ctx.save();
			ctx.globalAlpha = alpha;

			if (p.color === '#C96E67' && alpha > 0.2) {
				ctx.shadowColor = '#C96E67';
				ctx.shadowBlur = 22;
			}

			ctx.beginPath();
			ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
			ctx.fillStyle = p.color;
			ctx.fill();

			ctx.shadowBlur = 0;

			ctx.beginPath();
			ctx.arc(p.x - p.r * 0.28, p.y - p.r * 0.3, p.r * 0.22, 0, Math.PI * 2);
			ctx.fillStyle = 'rgba(255,255,255,0.55)';
			ctx.fill();

			ctx.restore();
		}

		function draw() {
			ctx.clearRect(0, 0, width, height);

			ctx.strokeStyle = 'rgba(104, 130, 153, 0.10)';
			ctx.lineWidth = 1;

			for (let x = 0; x < width; x += 36) {
				ctx.beginPath();
				ctx.moveTo(x, 0);
				ctx.lineTo(x, height);
				ctx.stroke();
			}

			for (let y = 0; y < height; y += 36) {
				ctx.beginPath();
				ctx.moveTo(0, y);
				ctx.lineTo(width, y);
				ctx.stroke();
			}

			particles.forEach((p) => drawParticle(p));

			if (redParticle) drawParticle(redParticle, redOpacity);
		}

		function animate(time) {
			if (!lastTime) lastTime = time;

			const dt = Math.min((time - lastTime) / 1000, 0.02);
			lastTime = time;

			// Chapter transitions.
			if (visualEvent !== previousEvent) {
				const oldEvent = previousEvent;
				previousEvent = visualEvent;
				spawnAccumulator = 0;

				if (visualEvent === 'empty' || visualEvent === 'spawn-box') {
					particles = [];
					redParticle = null;
					redOpacity = 0;
					chaosEnergy = 0;
				}

				if (visualEvent === 'spawn-balls') {
					particles = [];
				}

				if (visualEvent === 'spawn-red') {
					redParticle = createRedParticle();
					redOpacity = 0;
				}

				if (visualEvent === 'chaos') {
					chaosEnergy = 1;
					if (!redParticle) redParticle = createRedParticle();

					// The red ball enters with a powerful burst.
					redParticle.vx = -1100;
					redParticle.vy = 850;
					redParticle.r = 20;
					redParticle.mass = 850;
					redOpacity = 1;
				}

				if (visualEvent === 'resist') {
					// Remove the red ball but preserve all existing momentum.
					redParticle = null;
					redOpacity = 0;
				}

				if (visualEvent === 'settled' || visualEvent === 'quiet') {
					chaosEnergy = 0;
				}
			}

			// Spawn the original ten balls.
			if (visualEvent === 'spawn-balls') {
				spawnAccumulator += dt;

				while (spawnAccumulator >= 0.32 && particles.length < 10) {
					particles.push(createParticle(particles.length));
					spawnAccumulator -= 0.32;
				}
			}

			// Interactive particle count.
			if (visualEvent === 'practice' || visualEvent === 'finalPractice') {
				while (particles.length < ballCount) {
					particles.push(createParticle(particles.length));
				}

				while (particles.length > ballCount) particles.pop();
			}

			if (!['empty', 'spawn-box', 'spawn-balls'].includes(visualEvent) && particles.length === 0) {
				for (let i = 0; i < 10; i++) particles.push(createParticle(i));
			}

			const shouldHaveRed =
				['spawn-red', 'red', 'tempt', 'chaos', 'stop'].includes(visualEvent) ||
				(visualEvent === 'finalPractice' && distraction);

			if (shouldHaveRed && !redParticle) {
				redParticle = createRedParticle();
				redOpacity = 0;
			}

			if (!shouldHaveRed && redParticle && visualEvent !== 'resist') {
				redOpacity = Math.max(0, redOpacity - dt * 1.5);
				if (redOpacity === 0) redParticle = null;
			}

			if (redParticle && shouldHaveRed) {
				redOpacity = Math.min(1, redOpacity + dt * 1.8);
			}

			// Chaos slowly dissipates after the distraction is ignored.
			const chaos = visualEvent === 'chaos';

			if (chaos) {
				chaosEnergy = Math.min(1.5, chaosEnergy + dt * 0.2);
			} else if (visualEvent === 'resist' || visualEvent === 'settled') {
				chaosEnergy = Math.max(0, chaosEnergy - dt * 0.13);
			} else if (visualEvent !== 'stop') {
				chaosEnergy = 0;
			}

			const moving = !['empty', 'spawn-box', 'spawn-balls'].includes(visualEvent);

			const calm = ['settled', 'quiet', 'thanks'].includes(visualEvent);
			const settling = visualEvent === 'settling' || visualEvent === 'resist';

			let targetRestitution = 0.76;

			if (settling) targetRestitution = 0.25;
			if (calm) targetRestitution = 0.12;
			if (chaos) targetRestitution = 1.04;

			if (typeof animate.restitution !== 'number') {
				animate.restitution = 0.76;
				animate.gravity = 520;
			}

			animate.restitution += (targetRestitution - animate.restitution) * Math.min(1, dt * 0.8);

			animate.gravity += (520 - animate.gravity) * Math.min(1, dt * 0.7);

			if (moving) {
				particles.forEach((p) => {
					updateParticle(p, dt, animate.restitution, animate.gravity, chaos);
				});

				if (redParticle && redOpacity > 0) {
					updateParticle(redParticle, dt, chaos ? 1.04 : 0.76, animate.gravity, chaos);
				}

				// Repeated collision passes improve dense-ball interactions.
				for (let pass = 0; pass < 3; pass++) {
					for (let i = 0; i < particles.length; i++) {
						for (let j = i + 1; j < particles.length; j++) {
							resolveCollision(particles[i], particles[j], animate.restitution);
						}

						if (redParticle && redOpacity > 0) {
							resolveCollision(particles[i], redParticle, chaos ? 1.08 : 0.8);
						}
					}
				}
			}

			draw();
			animationFrame = requestAnimationFrame(animate);
		}

		resize();
		window.addEventListener('resize', resize);
		animationFrame = requestAnimationFrame(animate);

		return () => {
			cancelAnimationFrame(animationFrame);
			window.removeEventListener('resize', resize);
		};
	});
</script>

<svelte:head>
	<title>Why Can't I Just Lock In?</title>
	<meta
		name="description"
		content="An interactive explainer about focus, distractions, and settling into a task."
	/>
	<meta name="theme-color" content="#F4F0E6" />
</svelte:head>

<div class:calm={isCalm} class:chaos={isChaos} class="experience">
	<audio
		bind:this={audio}
		onended={onAudioEnded}
		onerror={() => {
			playing = false;
			audioError = true;
		}}
	/>

	<header class="topbar">
		<a class="wordmark" href="/" aria-label="Home">
			<span>Made for HackClub Explorables by</span> Manik Sharma
		</a>

		<div class="progress-wrap">
			<div class="progress">
				<div style={`width:${((chapterIndex + 1) / chapters.length) * 100}%`}></div>
			</div>

			<span>
				{String(chapterIndex + 1).padStart(2, '0')} /
				{String(chapters.length).padStart(2, '0')}
			</span>
		</div>
	</header>

	<main>
		{#if chapterIndex === 0 && !userHasInteracted}
			<section class="intro">
				<div class="eyebrow"></div>

				<h1>WHY CAN’T I<br /><em>JUST LOCK IN?</em></h1>

				<p>
					A tiny interactive explainer about focus, distractions, and why getting back on track can
					feel so hard.
				</p>

				<button class="start-button" onclick={startExperience}>
					START THE EXPERIMENT <span>↗</span>
				</button>

				<div class="intro-orbit" aria-hidden="true">
					{#each Array(8) as _, i}
						<i style={`--i:${i}`}></i>
					{/each}
				</div>
			</section>
		{:else}
			<section class="stage">
				<div class:box-calm={isCalm} class:box-chaos={isChaos} class="tank-area">
					<div class="tank-glow"></div>

					<div class:visible={boxVisible} class="tank">
						<canvas bind:this={canvas} aria-label="A physics simulation of bouncing balls"></canvas>
					</div>
				</div>

				{#if scene === 'yoga'}
					<div class="yoga-panel">
						<div class="breathing-circle">
							<div class="breathing-inner"></div>
						</div>

						<div class="breathing-instructions">
							<div class="breathing-title">TAKE A BREATH</div>
							<p>Inhale as the circle expands.</p>
							<p>Exhale as it gently contracts.</p>
							<small>GO AT YOUR OWN PACE</small>
						</div>
					</div>
				{:else if scene === 'practice' || scene === 'finalPractice'}
					<div class="control-panel">
						<div class="panel-heading">
							<span>01 / SET THE SCENE</span>
							<span>EXPERIMENT</span>
						</div>

						<label class="range-control">
							<span>Number of balls <b>{balls}</b></span>

							<input type="range" min="4" max="24" bind:value={balls} oninput={finishExperiment} />

							<span class="range-ends">
								<small>FEW</small>
								<small>MANY</small>
							</span>
						</label>

						<button
							class:active={mentalTask}
							class="toggle-row"
							onclick={() => {
								mentalTask = !mentalTask;
								finishExperiment();
							}}
						>
							<span>
								<b>Another mental task</b>
								<small>Something else on your mind</small>
							</span>
							<i class="switch"></i>
						</button>

						{#if scene === 'finalPractice'}
							<button
								class:active={distraction}
								class="toggle-row"
								onclick={() => {
									distraction = !distraction;
									finishExperiment();
								}}
							>
								<span>
									<b>Unexpected distraction</b>
									<small>A notification or sudden thought</small>
								</span>
								<i class="switch"></i>
							</button>

							{#if distraction}
								<div class="mini-alert">
									<span></span> NEW DISTRACTION DETECTED
								</div>
							{/if}
						{/if}

						<p class="panel-note">
							Try changing one thing at a time. Notice how the scene changes.
						</p>
					</div>
				{:else if scene === 'tempt'}
					<div class="choice-panel">
						<p>THE DISTRACTION IS GETTING YOUR ATTENTION.</p>

						<div class="choice-buttons">
							<button class="choice-primary" onclick={giveInToDistraction}>
								FOLLOW IT <span>↗</span>
							</button>

							<button class="choice-secondary" onclick={ignoreDistraction}>
								LET IT PASS <span>→</span>
							</button>
						</div>
					</div>
				{:else if scene === 'resist'}
					<div class="choice-panel">
						<p>YOU DON'T HAVE TO FOLLOW EVERY THOUGHT.</p>

						<button class="choice-secondary" onclick={ignoreDistraction}>
							LET IT PASS <span>→</span>
						</button>
					</div>
				{/if}
			</section>
		{/if}
	</main>

	{#if experienceStarted}
		<footer class="caption-bar">
			<div class="caption-content">
				<div class="caption-tag">ze captions</div>

				<div class="caption">{caption}</div>

				{#if audioError && !waitingForInteraction}
					<div class="audio-hint">
						Narration not found — add the numbered mp3 to
						<code>static/audio/</code>, or continue with Next.
					</div>
				{/if}
			</div>

			<button
				class="next-button"
				onclick={next}
				disabled={(waitingForInteraction || chapterIndex === 14) && !userHasInteracted}
			>
				{chapterIndex === chapters.length - 1
					? 'REPLAY'
					: waitingForInteraction && !userHasInteracted
						? 'TRY IT FIRST'
						: 'NEXT'}
				<span>→</span>
			</button>
		</footer>
	{/if}

	<div class="ambient ambient-one"></div>
	<div class="ambient ambient-two"></div>
</div>

<style>
	:global(*) {
		box-sizing: border-box;
	}

	:global(html) {
		background: #f4f0e6;
	}

	:global(body) {
		margin: 0;
		font-family: 'Funnel Display', sans-serif;
	}

	:global(button),
	:global(input) {
		font: inherit;
	}

	.experience button:not(:disabled),
	.experience a,
	.experience [role='button'] {
		cursor: pointer;
	}

	.experience button:disabled {
		cursor: not-allowed;
	}

	.experience {
		--paper: #f4f0e6;
		--ink: #303d4a;
		--muted: #77838b;
		--blue: #7899b5;
		--yellow: #d9bd70;
		--line: rgba(48, 61, 74, 0.16);

		min-height: 100svh;
		overflow: hidden;
		position: relative;
		isolation: isolate;
		color: var(--ink);
		background: var(--paper);
		display: flex;
		flex-direction: column;
		transition: background 1.8s ease;
	}

	.experience.calm {
		background: #edf0e9;
	}

	.experience.chaos {
		background: #f1e9df;
	}

	.topbar {
		height: 76px;
		padding: 0 clamp(20px, 5vw, 76px);
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid var(--line);
		z-index: 2;
	}

	.wordmark {
		color: var(--ink);
		text-decoration: none;
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 0.16em;
	}

	.wordmark span {
		color: #8b969a;
		font-weight: 500;
	}

	.progress-wrap {
		display: flex;
		align-items: center;
		gap: 14px;
		width: min(34vw, 300px);
		color: #7c898e;
		font:
			10px ui-monospace,
			monospace;
		letter-spacing: 0.1em;
	}

	.progress {
		flex: 1;
		height: 3px;
		background: #d9dcd6;
		border-radius: 9px;
		overflow: hidden;
	}

	.progress div {
		height: 100%;
		background: var(--blue);
		transition: width 0.5s ease;
	}

	.sound-button {
		border: 1px solid var(--line);
		background: transparent;
		color: #596873;
		padding: 9px 12px;
		border-radius: 4px;
		font-size: 9px;
		letter-spacing: 0.12em;
	}

	main {
		flex: 1;
		display: grid;
		place-items: center;
		padding: 30px 20px 140px;
		position: relative;
		z-index: 1;
	}

	.intro {
		width: min(900px, 100%);
		position: relative;
		padding: 5vh 0 4vh;
		text-align: left;
	}

	.eyebrow,
	.stage-label {
		font:
			10px ui-monospace,
			monospace;
		letter-spacing: 0.2em;
		color: #7b898e;
	}

	.pulse,
	.live-dot {
		display: inline-block;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #91a9a0;
		margin-right: 10px;
	}

	h1 {
		font-size: clamp(54px, 10vw, 120px);
		line-height: 0.9;
		margin: 32px 0 24px;
		font-weight: 850;
		color: #354553;
	}

	h1 em {
		color: #829eae;
		font-style: normal;
	}

	.intro p {
		max-width: 470px;
		color: #75828a;
		line-height: 1.7;
		font-size: 16px;
	}

	.start-button,
	.done-button {
		margin-top: 26px;
		border: 0;
		background: #d9bd70;
		color: #3e4140;
		padding: 16px 20px;
		font-size: 10px;
		font-weight: 850;
		letter-spacing: 0.13em;
		border-radius: 3px;
	}

	.start-button span,
	.done-button span {
		margin-left: 24px;
		font-size: 16px;
	}

	.intro-orbit {
		position: absolute;
		width: 270px;
		height: 270px;
		right: 5%;
		top: 18%;
		border: 1px solid rgba(120, 153, 181, 0.25);
		border-radius: 50%;
		animation: orbit 24s linear infinite;
	}

	.intro-orbit:before,
	.intro-orbit:after {
		content: '';
		position: absolute;
		inset: 22px;
		border: 1px solid rgba(120, 153, 181, 0.2);
		border-radius: 50%;
	}

	.intro-orbit:after {
		inset: 60px;
	}

	.intro-orbit i {
		position: absolute;
		width: 13px;
		height: 13px;
		border-radius: 50%;
		background: #d9bd70;
		left: 50%;
		top: -6px;
		transform: rotate(calc(var(--i) * 45deg)) translateY(135px);
	}

	@keyframes orbit {
		to {
			transform: rotate(360deg);
		}
	}

	.stage {
		width: min(1000px, 100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 22px;
	}

	.stage-label {
		align-self: flex-start;
	}

	.tank-area {
		width: min(680px, 100%);
		position: relative;
		padding: 24px 28px 34px;
		transition: transform 1s ease;
	}

	.tank {
		height: clamp(230px, 38vh, 370px);
		position: relative;
		overflow: hidden;
		border: 1px solid rgba(100, 125, 142, 0.4);
		border-radius: 8px 8px 18px 18px;
		background: #e9ece7;
		box-shadow: 0 18px 55px rgba(65, 78, 83, 0.09);
		opacity: 0;
		transform: scale(0.94) translateY(10px);
		transition:
			opacity 0.8s ease,
			transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.tank.visible {
		opacity: 1;
		transform: scale(1) translateY(0);
	}

	.tank canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.tank-glow {
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at center, rgba(120, 153, 181, 0.1), transparent 70%);
		pointer-events: none;
		z-index: 1;
	}

	.tank-caption {
		color: #829096;
		font:
			9px ui-monospace,
			monospace;
		letter-spacing: 0.18em;
		text-align: right;
		margin-top: 12px;
	}

	.control-panel,
	.choice-panel,
	.yoga-panel {
		width: min(600px, 100%);
		background: rgba(255, 255, 255, 0.56);
		border: 1px solid rgba(100, 125, 142, 0.22);
		padding: 20px 22px;
		border-radius: 8px;
		box-shadow: 0 15px 45px rgba(65, 78, 83, 0.06);
	}

	.panel-heading {
		display: flex;
		justify-content: space-between;
		color: #829096;
		font:
			9px ui-monospace,
			monospace;
		letter-spacing: 0.15em;
		margin-bottom: 20px;
	}

	.range-control {
		display: block;
		color: #45545e;
		font-size: 13px;
	}

	.range-control span:first-child {
		display: flex;
		justify-content: space-between;
		margin-bottom: 12px;
	}

	.range-control b {
		color: #879eaa;
		font:
			17px ui-monospace,
			monospace;
	}

	input[type='range'] {
		width: 100%;
		accent-color: #829eae;
		cursor: pointer;
	}

	.range-ends {
		display: flex;
		justify-content: space-between;
		color: #879398;
		font:
			8px ui-monospace,
			monospace;
		margin-top: 5px;
	}

	.toggle-row {
		width: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 15px 0;
		margin-top: 9px;
		border: 0;
		border-top: 1px solid var(--line);
		color: #45545e;
		text-align: left;
		background: transparent;
	}

	.toggle-row span {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.toggle-row b {
		font-size: 12px;
		font-weight: 650;
	}

	.toggle-row small {
		color: #879398;
		font-size: 10px;
	}

	.switch {
		width: 34px;
		height: 19px;
		border-radius: 20px;
		background: #d4d9d6;
		position: relative;
		transition: 0.2s;
	}

	.switch:after {
		content: '';
		position: absolute;
		width: 13px;
		height: 13px;
		top: 3px;
		left: 3px;
		border-radius: 50%;
		background: #fff;
		transition: 0.2s;
	}

	.toggle-row.active .switch {
		background: #8ca6b5;
	}

	.toggle-row.active .switch:after {
		left: 18px;
		background: #fff;
	}

	.panel-note {
		color: #829096;
		font-size: 10px;
		line-height: 1.5;
	}

	.done-button {
		margin-top: 8px;
		width: 100%;
	}

	.choice-panel p {
		color: #829096;
		font:
			10px ui-monospace,
			monospace;
		letter-spacing: 0.13em;
		margin: 0 0 16px;
	}

	.choice-buttons {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
	}

	.choice-primary,
	.choice-secondary {
		flex: 1;
		min-width: 130px;
		padding: 14px;
		border-radius: 3px;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
	}

	.choice-primary {
		border: 0;
		color: #fff;
		background: #b87970;
	}

	.choice-secondary {
		border: 1px solid rgba(120, 153, 181, 0.6);
		color: #66869e;
		background: transparent;
	}

	.choice-primary span,
	.choice-secondary span {
		float: right;
	}

	.yoga-panel {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 35px;
		min-height: 190px;
	}

	.breathing-circle {
		width: 100px;
		height: 100px;
		flex-shrink: 0;
		border-radius: 50%;
		background: rgba(120, 153, 181, 0.18);
		display: grid;
		place-items: center;
		animation: breathe 8s ease-in-out infinite;
	}

	.breathing-inner {
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: #d9bd70;
		opacity: 0.8;
	}

	@keyframes breathe {
		0%,
		100% {
			transform: scale(0.8);
			background: rgba(120, 153, 181, 0.16);
		}

		50% {
			transform: scale(1.35);
			background: rgba(120, 153, 181, 0.32);
		}
	}

	.breathing-instructions {
		color: #52616b;
	}

	.breathing-title {
		color: #829eae;
		font:
			10px ui-monospace,
			monospace;
		letter-spacing: 0.16em;
		margin-bottom: 12px;
	}

	.breathing-instructions p {
		margin: 5px 0;
		font-size: 13px;
	}

	.breathing-instructions small {
		display: block;
		margin-top: 14px;
		color: #929b9b;
		font:
			8px ui-monospace,
			monospace;
		letter-spacing: 0.12em;
	}

	.mini-alert {
		color: #b87970;
		font:
			9px ui-monospace,
			monospace;
		letter-spacing: 0.12em;
		margin-top: 12px;
	}

	.mini-alert span {
		display: inline-block;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #b87970;
		margin-right: 8px;
	}

	.caption-bar {
		position: fixed;
		z-index: 5;
		bottom: 0;
		left: 0;
		right: 0;
		min-height: 112px;
		padding: 18px clamp(20px, 5vw, 76px);
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 24px;
		background: rgba(244, 240, 230, 0.96);
		border-top: 1px solid var(--line);
	}

	.caption-content {
		max-width: 760px;
	}

	.caption-tag {
		color: #829eae;
		font:
			9px ui-monospace,
			monospace;
		letter-spacing: 0.18em;
		margin-bottom: 9px;
	}

	.caption {
		font-size: clamp(16px, 2vw, 22px);
		line-height: 1.35;
		font-weight: 620;
		letter-spacing: -0.025em;
		color: #354553;
	}

	.audio-hint {
		margin-top: 6px;
		color: #a56d60;
		font-size: 10px;
	}

	.audio-hint code {
		color: #805c4c;
	}

	.next-button {
		flex-shrink: 0;
		padding: 14px 17px;
		border: 1px solid rgba(120, 153, 181, 0.5);
		border-radius: 3px;
		background: #829eae;
		color: #fff;
		font-size: 10px;
		font-weight: 850;
		letter-spacing: 0.1em;
	}

	.next-button span {
		margin-left: 16px;
		font-size: 16px;
	}

	.next-button:disabled {
		opacity: 0.35;
	}

	.ambient {
		position: absolute;
		z-index: -1;
		width: 320px;
		height: 320px;
		border-radius: 50%;
		filter: blur(100px);
		opacity: 0.12;
		pointer-events: none;
	}

	.ambient-one {
		top: 10%;
		left: -180px;
		background: #d9bd70;
	}

	.ambient-two {
		bottom: 5%;
		right: -180px;
		background: #829eae;
	}

	@media (max-width: 650px) {
		.topbar {
			height: 62px;
			padding: 0 16px;
		}

		.progress-wrap {
			width: 30vw;
			gap: 7px;
		}

		.sound-button {
			padding: 8px;
			font-size: 8px;
		}

		main {
			padding: 20px 14px 150px;
		}

		.intro-orbit {
			opacity: 0.35;
			width: 160px;
			height: 160px;
			right: 0;
			top: 35%;
		}

		.intro-orbit i {
			transform: rotate(calc(var(--i) * 45deg)) translateY(80px);
		}

		.tank-area {
			padding: 10px 0 24px;
		}

		.tank {
			height: 250px;
		}

		.control-panel,
		.choice-panel {
			padding: 16px;
		}

		.yoga-panel {
			gap: 22px;
			padding: 18px;
		}

		.breathing-circle {
			width: 76px;
			height: 76px;
		}

		.breathing-inner {
			width: 38px;
			height: 38px;
		}

		.caption-bar {
			min-height: 128px;
			padding: 15px 16px;
			align-items: flex-end;
			gap: 12px;
		}

		.caption {
			font-size: 16px;
		}

		.next-button {
			padding: 13px 11px;
			font-size: 9px;
		}

		.next-button span {
			margin-left: 5px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.intro-orbit,
		.breathing-circle {
			animation-duration: 0.01ms;
			animation-iteration-count: 1;
		}
	}
</style>
