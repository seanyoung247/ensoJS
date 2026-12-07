
import Enso from "../enso";


export async function registerAll(root = document) {
    const ensoID = 'enso-component';

    // Collect component definition elements
    const definitions = root.querySelectorAll(`template[is="${ensoID}"]`);

    // Create and register components
    const results = await Promise.allSettled(
        Array.from(definitions, Enso.inline, Enso)
    );

    for (const result of results) {
        if (result.status === 'rejected') {
            console.error(result.reason);
        }
    }

    return results;
}


// Only run when the DOM is complete
if (document.readyState === 'loading') {
    (new Promise(resolve => {
        document.addEventListener('DOMContentLoaded', resolve, {
            once: true
        });
    })).then(()=>registerAll());
} else {
    registerAll();
}

