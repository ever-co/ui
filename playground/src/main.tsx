import { createRoot, hydrateRoot } from 'react-dom/client';

import { Page, readOptions } from './pages.js';

const container = document.getElementById('root');
// A page rendered on the server says which query it was rendered with.
const options = readOptions(container?.dataset.query ? `?${container.dataset.query}` : window.location.search);
document.documentElement.classList.toggle('dark', options.theme === 'dark');
document.documentElement.classList.toggle('pg-body-scroll', options.bodyScroll);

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
