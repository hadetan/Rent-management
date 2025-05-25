// workbox-config.js
module.exports = {
	globDirectory: 'build/', // Match your output directory
	globPatterns: ['**/*.{html,js,css,json,png,svg,ico,ttf,woff,woff2}'],
	swDest: 'build/service-worker.js',
	runtimeCaching: [
		{
			urlPattern: /\.(?:png|jpg|jpeg|svg|gif)$/,
			handler: 'CacheFirst',
		},
		{
			urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com/,
			handler: 'StaleWhileRevalidate',
		},
	],
	clientsClaim: true,
	skipWaiting: true,
	sourcemap: false,
};
