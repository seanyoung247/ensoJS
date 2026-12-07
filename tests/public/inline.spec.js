
import { it, vi, expect, describe, afterEach } from 'vitest';
import { testMode } from '../shared.js';


describe('inline module', () => {

    afterEach(() => {
        vi.restoreAllMocks();
        vi.resetModules();
        document.body.innerHTML = '';
    });
    
    it('Registers all component enso definitions in a document', async () => {

        document.body.innerHTML = `
            <template id="ignore-me"></template>
            <template is="enso-component" 
                tag="enso-inline-scan-test-1"
            >
                <template><div></div></template>
            </template>
            <template is="enso-component"
                tag="enso-inline-scan-test-2"
            >
                <template><div></div></template>
            </template>
            <template is="not-enso-component">
            </template>
        `;

        await testMode.importInline();

        // Finds all definitions and calls Enso.inline for each one
        expect(customElements.get("enso-inline-scan-test-1")).toBeDefined();
        expect(customElements.get("enso-inline-scan-test-2")).toBeDefined();

        // Non-Enso templates remain
        expect(document.querySelector("template#ignore-me")).not.toBeNull();
        expect(document.querySelector("template[is=not-enso-component]")).not.toBeNull();
    });

    it('deals with component failures', async () => {
        document.body.innerHTML = `
            <template is="enso-component" 
                tag="enso-inline-fail-test-1"
            >
                <template><div></div></template>
            </template>
            <template is="enso-component">
                <template><div></div></template>
            </template>
            <template is="enso-component"
                tag="enso-inline-fail-test-2"
            >
                <template><div></div></template>
            </template>
        `;
        const errorSpy = vi.spyOn(console, 'error')
            .mockImplementation(() => {});

        await testMode.importInline();
        expect(customElements.get("enso-inline-fail-test-1")).toBeDefined();
        expect(customElements.get("enso-inline-fail-test-2")).toBeDefined();
        expect(errorSpy).toHaveBeenCalledTimes(1);
    });
});
