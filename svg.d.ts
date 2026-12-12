/// <reference types="vite-plugin-pwa/client" />

declare module '*.scss';

declare module '*.svg' {
    import * as React from 'react';
    // SVGR handles plain .svg imports as React components instead of Vite asset URLs.
    const ReactComponent: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
    export default ReactComponent;
}
