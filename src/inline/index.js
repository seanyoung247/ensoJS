
import Enso from "../enso";


if (document.readyState === 'loading') {
    await new Promise(resolve => {
        document.addEventListener('DOMContentLoaded', resolve, {
            once: true
        });
    });
}


const ensoID = 'enso-component';
const definitions = document.querySelectorAll(`template[is="${ensoID}"]`);

const results = await Promise.allSettled(
    Array.from(definitions, Enso.inline, Enso)
);

for (const result of results) {
    if (result.status === 'rejected') {
        console.error(result.reason);
    }
}
