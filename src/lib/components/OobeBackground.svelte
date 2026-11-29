<script lang="ts">
	import { onMount } from 'svelte';

	let { visible = false } = $props();

	let ready = $state(false);

	let positions = $state([
		{ x: -15, y: -25, delay: -3 },
		{ x: 55, y: 60, delay: -11 },
		{ x: 30, y: 20, delay: -7 }
	]);

	onMount(() => {
		positions = [
			{
				x: Math.random() * 45 - 25,
				y: Math.random() * 45 - 25,
				delay: -Math.random() * 18
			},
			{
				x: Math.random() * 50 + 35,
				y: Math.random() * 50 + 35,
				delay: -Math.random() * 23
			},
			{
				x: Math.random() * 50 + 15,
				y: Math.random() * 50 + 10,
				delay: -Math.random() * 20
			}
		];

		ready = true;
	});
</script>

<div class="oobe-background" class:visible={visible && ready} aria-hidden="true">
	<div
		class="blob blob-one"
		style:left="{positions[0].x}vw"
		style:top="{positions[0].y}vh"
		style:--delay="{positions[0].delay}s"
	></div>

	<div
		class="blob blob-two"
		style:left="{positions[1].x}vw"
		style:top="{positions[1].y}vh"
		style:--delay="{positions[1].delay}s"
	></div>

	<div
		class="blob blob-three"
		style:left="{positions[2].x}vw"
		style:top="{positions[2].y}vh"
		style:--delay="{positions[2].delay}s"
	></div>

	<div class="noise"></div>
</div>

<style>
	.oobe-background {
		position: fixed;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
		background: #000;
		opacity: 0;
		transform: scale(1.035);
		transition:
			opacity 900ms cubic-bezier(0.22, 1, 0.36, 1),
			transform 1400ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.oobe-background.visible {
		opacity: 1;
		transform: scale(1);
	}

	.blob {
		position: absolute;
		width: 65vw;
		height: 65vw;
		max-width: 900px;
		max-height: 900px;
		border-radius: 50%;
		pointer-events: none;
		will-change: transform;
	}

	.blob-one {
		background: radial-gradient(
			circle,
			#16e16e 0%,
			rgba(22, 225, 110, 0.7) 25%,
			rgba(22, 225, 110, 0.2) 50%,
			transparent 70%
		);
		animation: drift-one 18s ease-in-out infinite alternate;
		animation-delay: var(--delay);
	}

	.blob-two {
		background: radial-gradient(
			circle,
			rgba(22, 225, 110, 0.95) 0%,
			rgba(22, 225, 110, 0.45) 35%,
			transparent 70%
		);
		animation: drift-two 23s ease-in-out infinite alternate;
		animation-delay: var(--delay);
	}

	.blob-three {
		width: 45vw;
		height: 45vw;
		background: radial-gradient(
			circle,
			rgba(22, 225, 110, 0.75) 0%,
			rgba(22, 225, 110, 0.3) 40%,
			transparent 72%
		);
		animation: drift-three 20s ease-in-out infinite alternate;
		animation-delay: var(--delay);
	}

	@keyframes drift-one {
		to {
			transform: translate(35vw, 25vh) scale(1.2);
		}
	}

	@keyframes drift-two {
		to {
			transform: translate(-30vw, -25vh) scale(1.3);
		}
	}

	@keyframes drift-three {
		to {
			transform: translate(-15vw, 20vh) scale(0.8);
		}
	}

	/* Static dithering texture */
	.noise {
		position: absolute;
		inset: -50%;
		width: 200%;
		height: 200%;
		opacity: 0.075;
		pointer-events: none;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.65'/%3E%3C/svg%3E");
		background-repeat: repeat;
	}

	@media (prefers-reduced-motion: reduce) {
		.oobe-background,
		.blob {
			transition: none;
			animation: none;
		}
	}
</style>
