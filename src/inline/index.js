
import Enso from "../enso";


// Only run when the DOM is complete
if (document.readyState === 'loading') {
    await new Promise(resolve => {
        document.addEventListener('DOMContentLoaded', resolve, {
            once: true
        });
    });
}


const ensoID = 'enso-component';

// Collect component definition elements
const definitions = document.querySelectorAll(`template[is="${ensoID}"]`);

// Create and register components
const results = await Promise.allSettled(
    Array.from(definitions, Enso.inline, Enso)
);

for (const result of results) {
    if (result.status === 'rejected') {
        console.error(result.reason);
    }
}
