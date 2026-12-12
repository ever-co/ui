import { createRoot, hydrateRoot } from 'react-dom/client';

import { Page, readOptions } from './pages.js';

const options = readOptions(window.location.search);
document.documentElement.classList.toggle('dark', options.theme === 'dark');
document.documentElement.classList.toggle('pg-body-scroll', options.bodyScroll);

const container = document.getElementById('root');
if (container) {
	if (container.hasAttribute('data-ssr')) {
		hydrateRoot(container, <Page options={options} />, {
			onRecoverableError(error) {
				console.error('hydration:', error);
			}
		});
	} else {
		createRoot(container).render(<Page options={options} />);
	}
}
