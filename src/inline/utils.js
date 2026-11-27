
/**
 * Runs a callback function when DOM is loaded.
 * @param {Function} callback 
 */
export function whenLoaded(callback) {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", callback, {
            once: true
        });
    } else {
        callback();
    }
}


export function customTemplatesSupported() {
    const tag = 'enso-template-support-test';

    try {
        class TestTemplate extends HTMLTemplateElement {}

        customElements.define(tag, TestTemplate, {
            extends: 'template'
        });

        const element = document.createElement('template', {
            is: tag
        });

        return element instanceof TestTemplate;
    } catch {
        return false;
    }
}