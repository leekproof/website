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

	const palette = ['#16e16e', '#ff69b4', '#f2ecce', '#83b89a', '#c9a6c0'];

	let chapterIndex = $state(0);
	let audioError = $state(false);
	let playing = $state(false);

	let balls = $state(10);
	let mentalTask = $state(false);
	let distraction = $state(false);
	let gaveIn = $state(false);
	let userHasInteracted = $state(false);
	let experienceStarted = $state(false);
	let stopChoiceMade = $state(false);
	let prediction = $state('');

	let visualEvent = $state('empty');

	let interrupted = $state(false);
	let taskProgress = $state(0);
	let recoverySeconds = $state(0);
	let recoveryResult = $state(null);
	let progressBeforeInterrupt = 0;
	let recovering = false;
	let interruptionCount = $state(0);
	let interruptionTimer;

	let audio;
	let canvas = $state(null);
	let audioTimer = null;
	let audioGeneration = 0;

	let current = $derived(chapters[chapterIndex]);
	let scene = $derived(current.scene);
	let caption = $derived(current.caption);
	let waitingForInteraction = $derived(!!current.interactive);

	let attentionLoad = $derived(
		Math.min(100, balls * 2.2 + (mentalTask ? 22 : 0) + (distraction ? 25 : 0))
	);

	let focusQuality = $derived(Math.max(0.15, 1 - attentionLoad / 140));

	let isCalm = $derived(['settled', 'quiet', 'resist', 'thanks'].includes(visualEvent));

	let isChaos = $derived(visualEvent === 'chaos');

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

		if (event === 'tempt') {
			gaveIn = false;
			prediction = '';
		}

		if (event === 'stop') {
			stopChoiceMade = false;
		}

		if (event === 'practice' || event === 'finalPractice') {
			userHasInteracted = false;
		}

		if (event === 'finalPractice') {
			taskProgress = 0;
			recoverySeconds = 0;
			recoveryResult = null;
			interruptionCount = 0;
			interrupted = false;
			recovering = false;
			distraction = false;
			mentalTask = false;
			balls = 10;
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

		if (chapters[index].interactive) userHasInteracted = false;

		playClip(index);
	}

	function next() {
		if (waitingForInteraction && !userHasInteracted) return;
		if (chapterIndex === 14 && !stopChoiceMade) return;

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

	function makePrediction(value) {
		prediction = value;
		userHasInteracted = true;
	}

	function ignoreDistraction() {
		distraction = false;
		gaveIn = false;
		visualEvent = 'resist';
		userHasInteracted = true;
		stopChoiceMade = true;
	}

	function giveInToDistraction() {
		gaveIn = true;
		distraction = true;
		visualEvent = 'chaos';
		userHasInteracted = true;
		stopChoiceMade = true;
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

	function interruptTask() {
		if (interrupted) return;

		progressBeforeInterrupt = taskProgress;
		taskProgress = Math.max(0, taskProgress - 12);
		recoverySeconds = 0;
		recoveryResult = null;
		recovering = true;
		interrupted = true;
		interruptionCount++;
		distraction = true;

		if (interruptionTimer) clearTimeout(interruptionTimer);

		interruptionTimer = window.setTimeout(() => {
			interrupted = false;
			distraction = false;
		}, 1800);
	}

	function resetExperiment() {
		taskProgress = 0;
		recoverySeconds = 0;
		recoveryResult = null;
		interruptionCount = 0;
		interrupted = false;
		recovering = false;
		distraction = false;
		mentalTask = false;
		balls = 10;
		finishExperiment();
	}

	$effect(() => {
		if (scene !== 'finalPractice') return;

		const timer = window.setInterval(() => {
			if (!interrupted && taskProgress < 100) {
				const gain = 0.28 * focusQuality;
				taskProgress = Math.min(100, taskProgress + gain);

				if (recovering) {
					recoverySeconds += 0.12;

					if (taskProgress >= progressBeforeInterrupt) {
						recoveryResult = recoverySeconds;
						recovering = false;
					}
				}
			}
		}, 120);

		return () => window.clearInterval(timer);
	});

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

		let restitution = 0.76;
		let gravity = 500;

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
				y: height * 0.2,
				vx: -340,
				vy: 220,
				r: 17,
				mass: 400,
				color: '#ff69b4'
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

		function resolveCollision(a, b, bounce) {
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
			const velocity = rvx * nx + rvy * ny;

			if (velocity > 0) return;

			const impulse = (-(1 + bounce) * velocity) / (1 / a.mass + 1 / b.mass);

			a.vx -= (impulse * nx) / a.mass;
			a.vy -= (impulse * ny) / a.mass;
			b.vx += (impulse * nx) / b.mass;
			b.vy += (impulse * ny) / b.mass;
		}

		function updateParticle(p, dt, bounce, activeChaos) {
			p.vy += gravity * dt;

			if (activeChaos) {
				p.vx += random(-65, 65) * dt;
				p.vy += random(-45, 45) * dt;
			}

			p.x += p.vx * dt;
			p.y += p.vy * dt;

			if (p.x - p.r < 0) {
				p.x = p.r;
				p.vx = Math.abs(p.vx) * bounce;
			}

			if (p.x + p.r > width) {
				p.x = width - p.r;
				p.vx = -Math.abs(p.vx) * bounce;
			}

			if (p.y - p.r < 0) {
				p.y = p.r;
				p.vy = Math.abs(p.vy) * bounce;
			}

			if (p.y + p.r > height) {
				p.y = height - p.r;
				p.vy = -Math.abs(p.vy) * bounce;
				p.vx *= 0.985;

				if (Math.abs(p.vy) < 7 && !activeChaos) p.vy = 0;
			}
		}

		function drawParticle(p, alpha = 1) {
			ctx.save();
			ctx.globalAlpha = alpha;

			if (p.color === '#ff69b4') {
				ctx.shadowColor = '#ff69b4';
				ctx.shadowBlur = 13;
			}

			ctx.beginPath();
			ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
			ctx.fillStyle = p.color;
			ctx.fill();

			ctx.shadowBlur = 0;

			ctx.beginPath();
			ctx.arc(p.x - p.r * 0.28, p.y - p.r * 0.3, p.r * 0.2, 0, Math.PI * 2);
			ctx.fillStyle = 'rgba(255,255,255,0.45)';
			ctx.fill();

			ctx.restore();
		}

		function draw() {
			ctx.clearRect(0, 0, width, height);

			ctx.strokeStyle = 'rgba(14, 11, 11, 0.07)';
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

			if (visualEvent !== previousEvent) {
				previousEvent = visualEvent;
				spawnAccumulator = 0;

				if (visualEvent === 'empty' || visualEvent === 'spawn-box') {
					particles = [];
					redParticle = null;
					redOpacity = 0;
				}

				if (visualEvent === 'spawn-balls') {
					particles = [];
				}

				if (visualEvent === 'spawn-red') {
					redParticle = createRedParticle();
					redOpacity = 0;
				}

				if (visualEvent === 'chaos') {
					if (!redParticle) redParticle = createRedParticle();
					redParticle.vx = -420;
					redParticle.vy = 300;
					redOpacity = 1;
				}

				if (visualEvent === 'resist') {
					redParticle = null;
					redOpacity = 0;
				}

				if (visualEvent === 'settled' || visualEvent === 'quiet') {
					redParticle = null;
					redOpacity = 0;
				}
			}

			if (visualEvent === 'spawn-balls') {
				spawnAccumulator += dt;

				while (spawnAccumulator >= 0.32 && particles.length < 10) {
					particles.push(createParticle(particles.length));
					spawnAccumulator -= 0.32;
				}
			}

			if (visualEvent === 'practice' || visualEvent === 'finalPractice') {
				while (particles.length < balls) {
					particles.push(createParticle(particles.length));
				}

				while (particles.length > balls) particles.pop();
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
				redOpacity = Math.max(0, redOpacity - dt * 1.3);
				if (redOpacity === 0) redParticle = null;
			}

			if (redParticle && shouldHaveRed) {
				redOpacity = Math.min(1, redOpacity + dt * 1.5);
			}

			const chaos = visualEvent === 'chaos';
			const moving = !['empty', 'spawn-box', 'spawn-balls'].includes(visualEvent);

			let targetBounce = 0.76;

			if (['settling', 'resist'].includes(visualEvent)) targetBounce = 0.35;
			if (['settled', 'quiet', 'thanks'].includes(visualEvent)) targetBounce = 0.12;
			if (chaos) targetBounce = 0.82;

			restitution += (targetBounce - restitution) * Math.min(1, dt * 1.2);

			gravity += (500 - gravity) * Math.min(1, dt * 0.7);

			if (moving) {
				particles.forEach((p) => {
					updateParticle(p, dt, restitution, chaos);
				});

				if (redParticle && redOpacity > 0) {
					updateParticle(redParticle, dt, 0.75, false);
				}

				for (let pass = 0; pass < 3; pass++) {
					for (let i = 0; i < particles.length; i++) {
						for (let j = i + 1; j < particles.length; j++) {
							resolveCollision(particles[i], particles[j], restitution);
						}

						if (redParticle && redOpacity > 0) {
							resolveCollision(particles[i], redParticle, 0.8);
						}
					}
				}

				if (['settled', 'quiet', 'resist'].includes(visualEvent)) {
					particles.forEach((p) => {
						p.vx *= Math.max(0, 1 - dt * 0.45);
						p.vy *= Math.max(0, 1 - dt * 0.45);
					});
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
		content="An interactive explainer about attention, distractions and getting back on track."
	/>
	<meta name="theme-color" content="#f2ecce" />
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
			<span>MADE FOR HACK CLUB EXPLORABLES</span>
			MANIK SHARMA
		</a>

		<div class="progress-wrap">
			<div class="progress">
				<div style={`width:${((chapterIndex + 1) / chapters.length) * 100}%`}></div>
			</div>
			<span>{String(chapterIndex + 1).padStart(2, '0')} / 19</span>
		</div>

		<button class="sound-button" onclick={toggleAudio}>
			{playing ? 'PAUSE AUDIO' : 'PLAY AUDIO'}
		</button>
	</header>

	<main>
		{#if chapterIndex === 0 && !userHasInteracted}
			<section class="intro">
				<div class="eyebrow"><span></span> AN INTERACTIVE EXPERIMENT</div>

				<h1>WHY CAN'T I<br /><em>JUST LOCK IN?</em></h1>

				<p>
					A small exploration of attention, distractions, and why getting back on track can feel so
					difficult.
				</p>

				<button class="start-button" onclick={startExperience}>
					START THE EXPERIMENT <span>↗</span>
				</button>

				<div class="intro-orbit" aria-hidden="true">
					{#each Array(8) as _, i}
						<i style={`--i:${i}`}></i>
					{/each}
				</div>

				<div class="intro-bottom">
					<span>19 CHAPTERS</span>
					<span>ONE VERY DISTRACTED BRAIN</span>
				</div>
			</section>
		{:else}
			<section class="stage">
				<div class="stage-top">
					<span>THE EXPERIMENT</span>
					<span>{String(chapterIndex + 1).padStart(2, '0')}</span>
				</div>

				<div class:box-calm={isCalm} class:box-chaos={isChaos} class="tank-area">
					<div class="tank">
						<canvas
							bind:this={canvas}
							aria-label="A physics simulation of attention and distractions"
						></canvas>
					</div>
					<div class="tank-label">
						<span>SIMULATED ENVIRONMENT</span>
						<span>{visualEvent.toUpperCase()}</span>
					</div>
				</div>

				{#if scene === 'practice'}
					<div class="control-panel">
						<div class="panel-heading">
							<span>01 / EXPERIMENT</span>
							<span>CHANGE THE CONDITIONS</span>
						</div>

						<label class="range-control">
							<span>Number of competing stimuli <b>{balls}</b></span>
							<input type="range" min="4" max="24" bind:value={balls} oninput={finishExperiment} />
							<span class="range-ends"><small>FEWER</small><small>MORE</small></span>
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
								<small>Something else competing for your attention</small>
							</span>
							<i class="switch"></i>
						</button>

						<div class="load-section">
							<div class="load-label">
								<span>ILLUSTRATIVE COGNITIVE LOAD</span>
								<b>{Math.round(attentionLoad)}%</b>
							</div>
							<div class="load-track">
								<div style={`width:${attentionLoad}%`}></div>
							</div>
							<small>This is a visual teaching aid, not a measurement of your brain.</small>
						</div>

						<p class="panel-note">
							Try changing one variable at a time. Does the scene become harder to follow?
						</p>
					</div>
				{:else if scene === 'finalPractice'}
					<div class="control-panel">
						<div class="panel-heading">
							<span>02 / OPEN EXPERIMENT</span>
							<span>YOUR TURN</span>
						</div>

						<div class="task-box">
							<div class="task-heading">
								<span>YOUR TASK</span>
								<span>{interrupted ? 'INTERRUPTED' : 'IN PROGRESS'}</span>
							</div>

							<div class="task-progress">
								<div style={`width:${taskProgress}%`}></div>
							</div>

							<div class="task-stats">
								<span>{Math.round(taskProgress)}% PROGRESS</span>
								<span>{interruptionCount} INTERRUPTIONS</span>
							</div>
						</div>

						<label class="range-control">
							<span>Number of competing stimuli <b>{balls}</b></span>
							<input type="range" min="4" max="24" bind:value={balls} oninput={finishExperiment} />
							<span class="range-ends"><small>FEWER</small><small>MORE</small></span>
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
								<small>Increase the competing mental load</small>
							</span>
							<i class="switch"></i>
						</button>

						<button class="interrupt-button" onclick={interruptTask} disabled={interrupted}>
							{interrupted ? 'INTERRUPTION IN PROGRESS...' : 'INTERRUPT MY TASK ↗'}
						</button>

						{#if recoveryResult !== null}
							<div class="result">
								<span>TIME TO RECOVER TO PRE-INTERRUPTION PROGRESS</span>
								<b>{recoveryResult.toFixed(1)} seconds</b>
							</div>
						{:else if recovering}
							<div class="result">
								<span>RETURNING TO PREVIOUS PROGRESS</span>
								<b>{recoverySeconds.toFixed(1)}s</b>
							</div>
						{/if}

						{#if interruptionCount > 0}
							<button class="reset-button" onclick={resetExperiment}>RESET EXPERIMENT ↺</button>
						{/if}

						<p class="panel-note">
							Compare uninterrupted progress with interrupted progress. This is an illustrative
							model, not a scientifically measured recovery time.
						</p>
					</div>
				{:else if scene === 'tempt'}
					<div class="choice-panel">
						<div class="panel-heading">
							<span>MAKE A PREDICTION</span>
							<span>BEFORE YOU CONTINUE</span>
						</div>

						<p>What do you think happens when a distraction gets your attention?</p>

						<div class="choice-buttons">
							<button
								class:chosen={prediction === 'follow'}
								class="choice-primary"
								onclick={() => makePrediction('follow')}
							>
								I FOLLOW IT ↗
							</button>
							<button
								class:chosen={prediction === 'ignore'}
								class="choice-secondary"
								onclick={() => makePrediction('ignore')}
							>
								I IGNORE IT →
							</button>
						</div>

						{#if prediction}
							<p class="prediction-note">
								Your prediction is recorded. Now see what the simulation does.
							</p>
						{/if}
					</div>
				{:else if scene === 'stop'}
					<div class="choice-panel">
						<div class="panel-heading">
							<span>YOUR DECISION</span>
							<span>01 / 02</span>
						</div>

						<p>The distraction has your attention. What happens next?</p>

						<div class="choice-buttons">
							<button class="choice-primary" onclick={giveInToDistraction}>
								KEEP FOLLOWING IT ↗
							</button>
							<button class="choice-secondary" onclick={ignoreDistraction}> LET IT PASS → </button>
						</div>

						{#if stopChoiceMade}
							<p class="prediction-note">
								Decision made. Continue to see another side of the experiment.
							</p>
						{/if}
					</div>
				{:else if scene === 'resist'}
					<div class="choice-panel">
						<div class="panel-heading">
							<span>REDIRECT YOUR ATTENTION</span>
							<span>02 / 02</span>
						</div>

						<p>You don't have to follow every distraction.</p>

						<button class="choice-secondary full-button" onclick={ignoreDistraction}>
							LET IT PASS →
						</button>
					</div>
				{:else if scene === 'thanks'}
					<div class="choice-panel">
						<div class="panel-heading">
							<span>EXPERIMENT COMPLETE</span>
							<span>19 / 19</span>
						</div>

						<p>You've explored competing stimuli, distractions and task interruptions.</p>

						<div class="end-stats">
							<div>
								<b>{interruptionCount}</b>
								<span>INTERRUPTIONS</span>
							</div>
							<div>
								<b>{Math.round(attentionLoad)}%</b>
								<span>FINAL LOAD</span>
							</div>
						</div>

						<button class="start-button" onclick={() => goTo(0)}> START AGAIN ↗ </button>
					</div>
				{/if}

				{#if ['practice', 'finalPractice'].includes(scene)}
					<div class="science-note">
						<span>NOTE</span>
						The simulation simplifies a complicated cognitive process. Real attention is more complex
						than bouncing balls.
					</div>
				{/if}
			</section>
		{/if}
	</main>

	{#if experienceStarted}
		<footer class="caption-bar">
			<div class="caption-content">
				<div class="caption-tag">
					<span></span>
					CHAPTER {String(chapterIndex + 1).padStart(2, '0')}
				</div>

				<div class="caption">{caption}</div>

				{#if audioError && !waitingForInteraction}
					<div class="audio-hint">
						Narration not found — check <code>static/audio/{chapterIndex + 1}.mp3</code>. You can
						still continue.
					</div>
				{/if}
			</div>

			<button
				class="next-button"
				onclick={next}
				disabled={(waitingForInteraction && !userHasInteracted) ||
					(chapterIndex === 14 && !stopChoiceMade)}
			>
				{chapterIndex === chapters.length - 1
					? 'REPLAY'
					: waitingForInteraction && !userHasInteracted
						? 'TRY IT FIRST'
						: chapterIndex === 14 && !stopChoiceMade
							? 'MAKE A CHOICE'
							: 'NEXT'}
				<span>→</span>
			</button>
		</footer>
	{/if}
</div>

<style>
	:global(*) {
		box-sizing: border-box;
	}

	:global(html) {
		background: #f2ecce;
	}

	:global(body) {
		margin: 0;
		font-family: 'Funnel Display', Arial, sans-serif;
	}

	:global(button),
	:global(input) {
		font: inherit;
	}

	.experience {
		--paper: #f2ecce;
		--ink: #0e0b0b;
		--green: #16e16e;
		--pink: #ff69b4;
		--muted: #77766b;
		--line: rgba(14, 11, 11, 0.2);

		min-height: 100svh;
		display: flex;
		flex-direction: column;
		position: relative;
		overflow: hidden;
		color: var(--ink);
		background: var(--paper);
		transition: background 0.4s;
	}

	.experience.calm {
		background: #e9f0d6;
	}

	.experience.chaos {
		background: #f2dce4;
	}

	button {
		cursor: pointer;
	}

	button:disabled {
		cursor: not-allowed;
		opacity: 0.4;
	}

	.topbar {
		min-height: 68px;
		padding: 0 clamp(18px, 5vw, 70px);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		border-bottom: 1px solid var(--line);
	}

	.wordmark {
		color: var(--ink);
		text-decoration: none;
		font-size: 12px;
		font-weight: 900;
		letter-spacing: 0.1em;
	}

	.wordmark span {
		display: block;
		font-size: 8px;
		color: var(--muted);
		margin-bottom: 4px;
		letter-spacing: 0.12em;
	}

	.progress-wrap {
		display: flex;
		align-items: center;
		gap: 12px;
		width: min(30vw, 240px);
		font: 10px monospace;
	}

	.progress {
		flex: 1;
		height: 4px;
		background: rgba(14, 11, 11, 0.12);
		overflow: hidden;
	}

	.progress div {
		height: 100%;
		background: var(--green);
		transition: width 0.3s;
	}

	.sound-button {
		border: 1px solid var(--ink);
		background: transparent;
		padding: 9px 12px;
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.08em;
	}

	main {
		flex: 1;
		display: grid;
		place-items: center;
		padding: 30px 20px 145px;
	}

	.intro {
		width: min(900px, 100%);
		position: relative;
		padding: 5vh 0;
	}

	.eyebrow,
	.stage-top,
	.panel-heading,
	.caption-tag {
		font: 10px monospace;
		letter-spacing: 0.13em;
	}

	.eyebrow span,
	.caption-tag span {
		display: inline-block;
		width: 7px;
		height: 7px;
		background: var(--green);
		margin-right: 8px;
	}

	h1 {
		font-size: clamp(54px, 10vw, 116px);
		line-height: 0.9;
		margin: 32px 0 24px;
		font-weight: 950;
		letter-spacing: -0.075em;
	}

	h1 em {
		color: var(--green);
		font-style: normal;
		-webkit-text-stroke: 1px var(--ink);
	}

	.intro p {
		max-width: 430px;
		color: #555247;
		font-size: 16px;
		line-height: 1.7;
	}

	.start-button {
		margin-top: 22px;
		padding: 15px 19px;
		border: 1px solid var(--ink);
		background: var(--green);
		color: var(--ink);
		font-size: 10px;
		font-weight: 900;
		letter-spacing: 0.1em;
	}

	.start-button span {
		margin-left: 22px;
	}

	.intro-bottom {
		display: flex;
		gap: 30px;
		margin-top: 90px;
		color: var(--muted);
		font: 9px monospace;
		letter-spacing: 0.1em;
	}

	.intro-orbit {
		position: absolute;
		width: 220px;
		height: 220px;
		right: 6%;
		top: 20%;
		border: 1px solid rgba(14, 11, 11, 0.25);
		border-radius: 50%;
		animation: orbit 30s linear infinite;
	}

	.intro-orbit:before,
	.intro-orbit:after {
		content: '';
		position: absolute;
		inset: 28px;
		border: 1px solid rgba(14, 11, 11, 0.18);
		border-radius: 50%;
	}

	.intro-orbit:after {
		inset: 65px;
	}

	.intro-orbit i {
		position: absolute;
		width: 12px;
		height: 12px;
		background: var(--pink);
		border: 1px solid var(--ink);
		border-radius: 50%;
		left: 50%;
		top: -6px;
		transform: rotate(calc(var(--i) * 45deg)) translateY(110px);
	}

	@keyframes orbit {
		to {
			transform: rotate(360deg);
		}
	}

	.stage {
		width: min(900px, 100%);
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.stage-top {
		display: flex;
		justify-content: space-between;
		color: var(--muted);
	}

	.tank-area {
		width: 100%;
	}

	.tank {
		height: clamp(230px, 37vh, 360px);
		border: 1px solid var(--ink);
		background: #f8f4df;
		overflow: hidden;
	}

	.tank canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.tank-label {
		display: flex;
		justify-content: space-between;
		margin-top: 8px;
		font: 9px monospace;
		color: var(--muted);
		letter-spacing: 0.1em;
	}

	.control-panel,
	.choice-panel {
		width: 100%;
		padding: 20px;
		border: 1px solid var(--ink);
		background: rgba(255, 255, 255, 0.24);
	}

	.panel-heading {
		display: flex;
		justify-content: space-between;
		gap: 10px;
		margin-bottom: 20px;
		color: var(--muted);
	}

	.range-control {
		display: block;
		font-size: 12px;
	}

	.range-control span:first-child {
		display: flex;
		justify-content: space-between;
		margin-bottom: 12px;
	}

	.range-control b {
		font: 17px monospace;
	}

	input[type='range'] {
		width: 100%;
		accent-color: var(--green);
		cursor: pointer;
	}

	.range-ends {
		display: flex;
		justify-content: space-between;
		margin-top: 6px;
		color: var(--muted);
		font: 8px monospace;
	}

	.toggle-row {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 14px 0;
		margin-top: 10px;
		border: 0;
		border-top: 1px solid var(--line);
		background: transparent;
		color: var(--ink);
		text-align: left;
	}

	.toggle-row span {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.toggle-row b {
		font-size: 12px;
	}

	.toggle-row small {
		color: var(--muted);
		font-size: 10px;
	}

	.switch {
		width: 34px;
		height: 19px;
		background: #c8c5b4;
		border-radius: 20px;
		position: relative;
	}

	.switch:after {
		content: '';
		position: absolute;
		width: 13px;
		height: 13px;
		top: 3px;
		left: 3px;
		background: white;
		border-radius: 50%;
		transition: 0.2s;
	}

	.toggle-row.active .switch {
		background: var(--green);
	}

	.toggle-row.active .switch:after {
		left: 18px;
		background: var(--ink);
	}

	.load-section {
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}

	.load-label,
	.task-stats {
		display: flex;
		justify-content: space-between;
		font: 9px monospace;
		letter-spacing: 0.06em;
	}

	.load-label b {
		font-size: 13px;
	}

	.load-track,
	.task-progress {
		height: 7px;
		margin: 10px 0;
		background: rgba(14, 11, 11, 0.12);
		overflow: hidden;
	}

	.load-track div {
		height: 100%;
		background: var(--pink);
		transition: width 0.2s;
	}

	.load-section > small {
		color: var(--muted);
		font-size: 9px;
	}

	.panel-note {
		margin: 14px 0 0;
		color: var(--muted);
		font-size: 10px;
		line-height: 1.6;
	}

	.task-box {
		padding: 12px;
		margin-bottom: 18px;
		border: 1px solid var(--line);
	}

	.task-heading {
		display: flex;
		justify-content: space-between;
		font: 9px monospace;
	}

	.task-heading span:last-child {
		color: var(--pink);
	}

	.task-progress div {
		height: 100%;
		background: var(--green);
		transition: width 0.12s linear;
	}

	.task-stats {
		color: var(--muted);
		font-size: 8px;
	}

	.interrupt-button {
		width: 100%;
		margin-top: 14px;
		padding: 13px;
		background: var(--pink);
		border: 1px solid var(--ink);
		font-size: 10px;
		font-weight: 900;
		letter-spacing: 0.1em;
	}

	.result {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 12px 0;
		border-top: 1px solid var(--line);
		font: 9px monospace;
	}

	.result b {
		color: #168b48;
	}

	.reset-button {
		margin-top: 10px;
		padding: 8px 0;
		border: 0;
		background: transparent;
		font: 9px monospace;
		text-decoration: underline;
	}

	.choice-panel p {
		font-size: 12px;
		line-height: 1.6;
	}

	.choice-buttons {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
	}

	.choice-primary,
	.choice-secondary {
		flex: 1;
		min-width: 140px;
		padding: 14px;
		border: 1px solid var(--ink);
		font-size: 10px;
		font-weight: 850;
		letter-spacing: 0.07em;
	}

	.choice-primary {
		background: var(--pink);
		color: var(--ink);
	}

	.choice-secondary {
		background: transparent;
		color: var(--ink);
	}

	.choice-primary.chosen,
	.choice-secondary.chosen {
		background: var(--green);
	}

	.prediction-note {
		color: #168b48;
		font-size: 10px !important;
	}

	.full-button {
		width: 100%;
	}

	.science-note {
		padding: 10px 12px;
		border-left: 3px solid var(--green);
		color: var(--muted);
		font-size: 10px;
		line-height: 1.5;
	}

	.science-note span {
		margin-right: 10px;
		color: var(--ink);
		font: 9px monospace;
	}

	.end-stats {
		display: flex;
		gap: 40px;
		padding: 15px 0;
	}

	.end-stats div {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.end-stats b {
		font-size: 24px;
	}

	.end-stats span {
		color: var(--muted);
		font: 8px monospace;
	}

	.caption-bar {
		position: fixed;
		z-index: 5;
		bottom: 0;
		left: 0;
		right: 0;
		min-height: 112px;
		padding: 18px clamp(18px, 5vw, 70px);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		background: var(--paper);
		border-top: 1px solid var(--ink);
	}

	.caption-content {
		max-width: 760px;
	}

	.caption-tag {
		margin-bottom: 9px;
		color: var(--muted);
	}

	.caption {
		font-size: clamp(15px, 2vw, 21px);
		font-weight: 700;
		line-height: 1.4;
		letter-spacing: -0.025em;
	}

	.audio-hint {
		margin-top: 6px;
		color: #a04475;
		font-size: 10px;
	}

	.next-button {
		flex-shrink: 0;
		padding: 13px 17px;
		border: 1px solid var(--ink);
		background: var(--green);
		color: var(--ink);
		font-size: 10px;
		font-weight: 900;
		letter-spacing: 0.1em;
	}

	.next-button span {
		margin-left: 16px;
	}

	.next-button:disabled {
		opacity: 0.4;
	}

	@media (max-width: 650px) {
		.topbar {
			min-height: 60px;
			padding: 0 14px;
			gap: 8px;
		}

		.wordmark {
			font-size: 9px;
		}

		.wordmark span {
			font-size: 7px;
		}

		.progress-wrap {
			width: 25vw;
			gap: 6px;
		}

		.progress-wrap > span {
			font-size: 8px;
		}

		.sound-button {
			padding: 8px;
			font-size: 8px;
		}

		main {
			padding: 20px 14px 150px;
		}

		.intro-orbit {
			width: 140px;
			height: 140px;
			right: 0;
			top: 40%;
			opacity: 0.4;
		}

		.intro-orbit i {
			transform: rotate(calc(var(--i) * 45deg)) translateY(70px);
		}

		.intro-bottom {
			margin-top: 60px;
			gap: 15px;
			font-size: 8px;
		}

		.tank {
			height: 240px;
		}

		.control-panel,
		.choice-panel {
			padding: 14px;
		}

		.panel-heading {
			font-size: 8px;
		}

		.caption-bar {
			min-height: 125px;
			padding: 14px;
			align-items: flex-end;
			gap: 10px;
		}

		.caption {
			font-size: 15px;
		}

		.next-button {
			padding: 12px 10px;
			font-size: 9px;
		}

		.next-button span {
			margin-left: 5px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.intro-orbit {
			animation: none;
		}
	}
</style>
