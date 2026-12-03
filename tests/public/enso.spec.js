
import { it, vi, expect, beforeAll, afterEach, describe } from 'vitest';
import { testMode, nextFrame } from '../shared.js';


const createInline = str => {
    document.body.innerHTML = str;
    return document.body.firstElementChild;
};


describe('Enso', () => {
    let Enso

    beforeAll(async () => {
        const mod = await testMode.importModule();
            ({ default: Enso } = mod);
    });

    describe('Enso.component', () => {
        it('returns the registered component class', () => {
            const tag = 'my-test';
            const ComponentClass = Enso.component(tag, {
                template: '<div></div>'
            });

            expect(typeof ComponentClass).toBe('function');
            expect(ComponentClass.tagName).toBe(tag);
            expect(customElements.get(tag)).toBe(ComponentClass);
            expect(Object.getPrototypeOf(ComponentClass.prototype))
                .toBeInstanceOf(HTMLElement);
        });
    });

    describe('Enso.define', () => {
        it('creates a component class without registering it', () => {
            // const tag = 'enso-define-test';

            const ComponentClass = Enso.define({
                template: '<div></div>'
            });

            expect(typeof ComponentClass).toBe('function');
            expect(Object.getPrototypeOf(ComponentClass.prototype))
                .toBeInstanceOf(HTMLElement);

            // expect(customElements.get(tag)).toBeUndefined();
        });
    });

    describe('Enso.register', () => {
        it('registers and returns the component class', () => {
            const tag = 'enso-register-test';
            const ComponentClass = Enso.define({
                template: '<div></div>'
            });

            const result = Enso.register(tag, ComponentClass);

            expect(result).toBe(ComponentClass);
            expect(result.tagName).toBe(tag);
            expect(customElements.get(tag)).toBe(ComponentClass);
        });

        it('returns the same class if already registered', () => {
            const tag = 'enso-register-existing-test';
            const ComponentClass = Enso.define({
                template: '<div></div>'
            });

            Enso.register(tag, ComponentClass);
            const result = Enso.register(tag, ComponentClass);

            expect(result).toBe(ComponentClass);
            expect(result.tagName).toBe(tag);
            expect(customElements.get(tag)).toBe(ComponentClass);
        });

        it('throws if the tag is used by another component', () => {
            const tag = 'enso-register-conflict-test';

            const ComponentA = Enso.define({
                template: '<div></div>'
            });

            const ComponentB = Enso.define({
                template: '<span></span>'
            });

            Enso.register(tag, ComponentA);

            expect(() => {
                Enso.register(tag, ComponentB);
            }).toThrow();
        });
    });

    describe('Enso.inline', () => {

        afterEach(() => {
            vi.restoreAllMocks();
            document.body.innerHTML = "";
        });

        it('returns and registers a component with the given tag', async () => {
            const testTag = "enso-basic-inline-test";
            const template = createInline(`
                <template is="enso-component" tag="${testTag}">
                    <template>
                        <div>Hello World</div>
                    </template>
                </template>
            `);

            const Component = await Enso.inline(template);

            // Returned class is a valid element class:
            expect(Component.prototype).toBeInstanceOf(HTMLElement);
            // Element is registered.
            expect(customElements.get(testTag)).toBe(Component);
            // Removes definition template element
            expect(document.querySelector('template')).toBeNull();
        });

        it('loads internal and external styles', async () => {

            const fetchMock = vi.spyOn(globalThis, 'fetch')
                .mockResolvedValue(new Response(
                    'div { color: red; }',
                    { status: 200 }
                ));

            const testTag = "enso-styles-inline-test";
            const template = createInline(`
                <template is="enso-component" tag="${testTag}">
                    <style>
                        div { color: black; }
                    </style>
                    <style src="./test.css"></style>
                    <template>
                        <div>Hello World</div>
                        <div class="test">Hello World</div>
                    </template>
                </template>
            `);

            const Component = await Enso.inline(template);

            // The external stylesheet is loaded
            expect(fetchMock).toHaveBeenCalledWith(
                new URL('./test.css', template.baseURI)
            );
            // Stylesheets appear in the correct order
            expect(Component.prototype.styles[0].cssRules[0].cssText)
                .toBe('div { color: black; }');
            expect(Component.prototype.styles[1].cssRules[0].cssText)
                .toBe('div { color: red; }');
            expect(Component.prototype.styles).toHaveLength(2);
        });

        it('deals with failiures to load external styles', async () => {

            const fetchMock = vi.spyOn(globalThis, 'fetch')
                .mockResolvedValue(new Response('',
                    { status: 404 }
                ));

            const testTag = "enso-styles-error-inline-test";
            const template = createInline(`
                <template is="enso-component" tag="${testTag}">
                    <style src="./test.css"></style>
                    <template><div></div></template>
                </template>
            `);

            await expect(Enso.inline(template)).rejects.toThrow();
        });

        it('defines script, watched, and settings fields', async () => {
            const testTag = "enso-fields-inline-test";
            const template = createInline(`
                <template is="enso-component" tag="${testTag}">
                    <script type="enso">
                        settings({
                            useShadow: false
                        });

                        watched({
                            value: attr(0)
                        });

                        script({
                            increment() {
                                this.value++;
                            }
                        });
                    </script>

                    <template>
                        <button @click="this.increment">{{ @:value }}</button>
                    </template>
                </template>
            `);

            await Enso.inline(template);
            const element = document.createElement(testTag);

            document.body.append(element);
            const button = element.getElementsByTagName('button')[0];

            // Watched values exist and are initialised
            expect(element.value).toBe(0);
            // Internal template created and available in the lightDOM
            expect(button).toBeDefined();
            // Script methods appended to component
            element.increment();
            await nextFrame();
            expect(element.value).toBe(1);
            expect(button.textContent).toBe('1')
        });

        it('replaces definition with live version and copies attributes', async () => {
            const testTag = "enso-replace-inline-test";
            const template = createInline(`
                <template is="enso-component" 
                    tag="${testTag}" 
                    replace 
                    value="5"
                >
                    <script type="enso">
                        watched({
                            value: attr(0)
                        });
                    </script>

                    <template>
                        <button @click="()=>this.value++">{{ @:value }}</button>
                    </template>
                </template>    
            `);

            await Enso.inline(template);

            // Template definition removed:
            expect(document.getElementsByTagName('template').length).toBe(0);
            // Live component element has been inserted
            const element = document.getElementsByTagName(testTag)[0];
            expect(element).toBeDefined();
            // Inserted element has the correct attributes
            expect(element.hasAttribute('is')).toBe(false);
            expect(element.hasAttribute('tag')).toBe(false);
            expect(element.hasAttribute('replace')).toBe(false);
            expect(element.hasAttribute('value')).toBe(true);
            expect(element.getAttribute('value')).toBe('5');
            expect(element.value).toBe(5);
        });

        it('deals with a missing tag attribute', async () => {
            const template = createInline(`
                <template is="enso-component">
                    <template><div></div></template>
                </template>
            `);

            await expect(Enso.inline(template)).rejects.toThrow();
        });

        it('deals with script errors', async () => {
            const testTag = "enso-script-error-inline-test";
            const template = createInline(`
                <template is="enso-component"
                    tag="${testTag}"
                >
                    <script type="enso">
                        const test =
                    </script>
                    <template><div></div></template>
                </template>
            `);

            await expect(Enso.inline(template)).rejects.toThrow();
            expect(customElements.get(testTag)).not.toBeDefined();
        });
    });
});
