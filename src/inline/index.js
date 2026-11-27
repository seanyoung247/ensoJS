
import Enso from "../enso";
import { customTemplatesSupported, whenLoaded } from "./utils";


const ensoID = 'enso-component';

if (customTemplatesSupported()) {

    class EnsoDefinition extends HTMLTemplateElement {
        #started = false;

        connectedCallback() {
            whenLoaded(() => {
                if (!this.isConnected || this.#started) return;

                this.#started = true;
                Enso.inline(this).catch(console.error);
            });
        }
    }
    customElements.define(ensoID, EnsoDefinition, {
        extends: 'template'
    });

} else {

    const definitions = document.querySelectorAll(`template[is="${ensoID}"]`);

    const results = await Promise.allSettled(
        Array.from(definitions, Enso.inline, Enso)
    );
    
    for (const result of results) {
        if (result.status === 'rejected') {
            console.error(result.reason);
        }
    }

}




