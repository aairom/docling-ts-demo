// Ambient module declaration — tells TypeScript that @docling/docling-components
// is a valid import even though it ships no .d.ts file.
declare module '@docling/docling-components'

// JSX intrinsic elements for the Docling web components.
// No top-level imports here (keeps this an ambient declaration file).
declare namespace JSX {
  interface IntrinsicElements {
    'docling-img': {
      ref?: import('react').Ref<HTMLElement>
      src?: string | object
      items?: string
      trim?: string
      backdrop?: boolean | ''
      pagenumbers?: boolean | ''
      style?: import('react').CSSProperties
      id?: string
      className?: string
    }
    'docling-table': {
      ref?: import('react').Ref<HTMLElement>
      src?: string | object
      items?: string
      style?: import('react').CSSProperties
      id?: string
      className?: string
    }
    'docling-tooltip':                { ref?: import('react').Ref<HTMLElement>; [k: string]: unknown }
    'docling-overlay':                { ref?: import('react').Ref<HTMLElement>; [k: string]: unknown }
    'docling-column':                 { ref?: import('react').Ref<HTMLElement>; [k: string]: unknown }
    'docling-item-text':              { ref?: import('react').Ref<HTMLElement>; [k: string]: unknown }
    'docling-item-table':             { ref?: import('react').Ref<HTMLElement>; [k: string]: unknown }
    'docling-item-provenance':        { ref?: import('react').Ref<HTMLElement>; [k: string]: unknown }
    'docling-picture-classification': { ref?: import('react').Ref<HTMLElement>; [k: string]: unknown }
    'docling-picture-description':    { ref?: import('react').Ref<HTMLElement>; [k: string]: unknown }
  }
}
