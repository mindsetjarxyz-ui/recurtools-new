export type CategoryId = 'video' | 'image' | 'pdf' | 'text'

export type Category = {
  id: CategoryId
  label: string
}

export const CATEGORIES: Category[] = [
  { id: 'video', label: 'Video' },
  { id: 'image', label: 'Image' },
  { id: 'pdf', label: 'PDF' },
  { id: 'text', label: 'Text & File' },
]

export type Faq = { question: string; answer: string }

export type Tool = {
  slug: string
  name: string
  category: CategoryId
  summary: string
  keywords: string[]
  metaTitle: string
  metaDescription: string
  h1: string
  intro: string
  steps: [string, string, string]
  faqs: Faq[]
  related: string[]
}

const PRIVACY_FAQ: Faq = {
  question: 'Are my files uploaded to a server?',
  answer:
    'No. RecurTools processes everything inside your browser using built-in web technology. Your files never leave your device, and nothing is stored after you close the page.',
}

export const TOOLS: Tool[] = [
  {
    slug: 'blur-part-of-video-online',
    name: 'Blur Part of Video',
    category: 'video',
    summary: 'Hide faces, plates or screens in a video with a draggable blur box.',
    keywords: ['blur video', 'censor', 'pixelate', 'hide face', 'redact'],
    metaTitle: 'Blur Part of Video Online – Free, No Upload',
    metaDescription:
      'Blur, pixelate or black out part of a video online for free. Drag a box over faces or text, preview the result and download. Processed in your browser.',
    h1: 'Blur part of a video',
    intro:
      'Drag a box over a face, number plate or screen, choose blur, pixelate or a solid black box, then preview the processed video before you download it.',
    steps: ['Upload a video', 'Place the box and pick an effect', 'Preview and download'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'Why does processing take as long as the video?',
        answer:
          'Browsers re-encode video by playing it back in real time, so a 30-second clip takes roughly 30 seconds. Keep the tab open and visible while it works.',
      },
      {
        question: 'What format is the output?',
        answer:
          'Most browsers export WebM, which plays in Chrome, Firefox, Edge and VLC. Safari may export MP4 instead. The original resolution is kept.',
      },
      {
        question: 'Is the audio kept?',
        answer:
          'When your browser allows it, the original audio track is included. If it cannot be captured you can still export a silent version.',
      },
    ],
    related: ['video-to-gif-converter-online', 'blur-part-of-image-online', 'compress-image-to-kb-online'],
  },
  {
    slug: 'video-to-gif-converter-online',
    name: 'Video to GIF',
    category: 'video',
    summary: 'Turn a short clip into an animated GIF with your own length and width.',
    keywords: ['gif', 'animated', 'mp4 to gif', 'convert video', 'meme'],
    metaTitle: 'Video to GIF Converter Online – Free, No Watermark',
    metaDescription:
      'Convert MP4, WebM or MOV clips to animated GIFs for free. Choose start time, length, width and frame rate. No watermark, no upload.',
    h1: 'Convert video to GIF',
    intro:
      'Pick the moment you want, set the length, width and smoothness, and get a looping GIF without a watermark.',
    steps: ['Upload a video', 'Choose start, length and width', 'Preview and download the GIF'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'How long can my GIF be?',
        answer:
          'Up to 15 seconds. GIFs grow quickly in size, so short clips at 320–480 px wide work best for chats and social posts.',
      },
      {
        question: 'How do I make the GIF smaller?',
        answer: 'Lower the width, reduce the frame rate or shorten the clip. Each of these cuts the file size noticeably.',
      },
    ],
    related: ['blur-part-of-video-online', 'image-converter-jpg-png-webp-online', 'compress-image-to-kb-online'],
  },
  {
    slug: 'blur-part-of-image-online',
    name: 'Blur Part of Image',
    category: 'image',
    summary: 'Blur, pixelate or black out a selected area of a photo or screenshot.',
    keywords: ['blur image', 'censor photo', 'pixelate', 'redact screenshot', 'hide'],
    metaTitle: 'Blur Part of Image Online – Free Photo Blur Tool',
    metaDescription:
      'Blur, pixelate or black out part of any image online. Drag and resize a box, preview the result, then download. Free, private and processed in your browser.',
    h1: 'Blur part of an image',
    intro:
      'Drag and resize a box over anything you want to hide, choose blur, pixelate or black, then click Start Blur to preview before downloading.',
    steps: ['Upload an image', 'Place the box and pick an effect', 'Start Blur, preview, download'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'Which effect hides information most reliably?',
        answer:
          'A solid black box is the only effect that cannot be reversed. Strong pixelation is safe for most uses; light blur on text can sometimes still be read.',
      },
      {
        question: 'Does the image lose quality?',
        answer: 'No. The output keeps the original resolution. Only the area inside the box is changed.',
      },
    ],
    related: ['blur-part-of-video-online', 'compress-image-to-kb-online', 'image-converter-jpg-png-webp-online'],
  },
  {
    slug: 'image-converter-jpg-png-webp-online',
    name: 'Image Converter',
    category: 'image',
    summary: 'Convert several images at once between JPG, PNG and WebP.',
    keywords: ['convert image', 'jpg to png', 'png to jpg', 'webp', 'format'],
    metaTitle: 'Image Converter JPG, PNG, WebP Online – Free Batch Convert',
    metaDescription:
      'Convert images between JPG, PNG and WebP online for free. Batch convert multiple files, set quality and download each result. No upload needed.',
    h1: 'Convert images to JPG, PNG or WebP',
    intro: 'Add one or many images, pick the format you need, and convert them all at once.',
    steps: ['Add one or more images', 'Choose format and quality', 'Convert, preview, download'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'What happens to transparent backgrounds?',
        answer:
          'PNG and WebP keep transparency. JPG does not support it, so transparent areas are filled with white.',
      },
      {
        question: 'Which format should I choose?',
        answer:
          'JPG for photos, PNG for screenshots and graphics with sharp edges, WebP for the smallest files on modern websites.',
      },
    ],
    related: ['compress-image-to-kb-online', 'image-to-pdf-converter-online', 'blur-part-of-image-online'],
  },
  {
    slug: 'compress-image-to-kb-online',
    name: 'Compress Image to KB',
    category: 'image',
    summary: 'Shrink an image to a target file size such as 50 KB, 100 KB or 200 KB.',
    keywords: ['compress', 'reduce size', 'kb', 'resize', 'smaller'],
    metaTitle: 'Compress Image to KB Online – 20 KB, 50 KB, 100 KB',
    metaDescription:
      'Compress a JPG, PNG or WebP image to an exact target size in KB for forms and uploads. See before and after size, then download. Free and private.',
    h1: 'Compress an image to a target size',
    intro:
      'Enter the size you need — for example 50 KB for an application form — and get the best-looking image that fits.',
    steps: ['Upload an image', 'Set a target size in KB', 'Compress, compare, download'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'Why did the image get smaller in pixels?',
        answer:
          'If the target cannot be reached by lowering quality alone, the dimensions are reduced step by step until the file fits.',
      },
      {
        question: 'Can I compress to an exact number of KB?',
        answer:
          'The result is always at or just under your target. Exact byte counts are not possible with lossy formats, but it will never exceed the limit you set.',
      },
    ],
    related: ['image-converter-jpg-png-webp-online', 'image-to-pdf-converter-online', 'blur-part-of-image-online'],
  },
  {
    slug: 'image-to-pdf-converter-online',
    name: 'Image to PDF',
    category: 'pdf',
    summary: 'Combine photos or scans into a single PDF, in the order you choose.',
    keywords: ['jpg to pdf', 'combine images', 'scan to pdf', 'photo pdf', 'merge'],
    metaTitle: 'Image to PDF Converter Online – Combine JPG & PNG',
    metaDescription:
      'Convert JPG, PNG or WebP images to one PDF online. Reorder pages, choose A4, Letter or fit-to-image, and download. Free, no sign-up, no upload.',
    h1: 'Convert images to PDF',
    intro: 'Add your images, put them in order, choose a page size and create a single PDF.',
    steps: ['Add images', 'Reorder and choose page size', 'Create, preview, download'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'How many images can I add?',
        answer:
          'There is no fixed limit. Very large batches depend on your device memory; 50 phone photos is usually fine.',
      },
      {
        question: 'Will my images be cropped?',
        answer: 'No. Each image is scaled to fit inside the page with its proportions kept.',
      },
    ],
    related: ['pdf-to-image-converter-online', 'compress-image-to-kb-online', 'image-converter-jpg-png-webp-online'],
  },
  {
    slug: 'pdf-to-image-converter-online',
    name: 'PDF to Image',
    category: 'pdf',
    summary: 'Save every page of a PDF as a sharp PNG image.',
    keywords: ['pdf to png', 'pdf to jpg', 'extract pages', 'pdf image'],
    metaTitle: 'PDF to Image Converter Online – Each Page as PNG',
    metaDescription:
      'Convert each PDF page to a high-quality PNG image online. Choose resolution, preview every page and download individually. Free and private.',
    h1: 'Convert PDF pages to images',
    intro: 'Upload a PDF, choose the resolution, and get a PNG for every page that you can preview and download.',
    steps: ['Upload a PDF', 'Choose resolution', 'Convert, preview, download pages'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'Can I convert password-protected PDFs?',
        answer: 'Not yet. Remove the password in your PDF reader first, then convert the unlocked copy.',
      },
      {
        question: 'Which resolution should I pick?',
        answer: 'Standard (1×) for screens, High (2×) for most uses, and Print (3×) for crisp printing or zooming in.',
      },
    ],
    related: ['image-to-pdf-converter-online', 'image-converter-jpg-png-webp-online', 'compress-image-to-kb-online'],
  },
  {
    slug: 'text-to-file-converter-online',
    name: 'Text to File',
    category: 'text',
    summary: 'Paste text and save it as a TXT, Markdown or HTML file, with a live word count.',
    keywords: ['txt', 'markdown', 'html', 'word counter', 'character count', 'save text'],
    metaTitle: 'Text to File Converter Online – TXT, MD, HTML + Word Counter',
    metaDescription:
      'Turn pasted text into a TXT, Markdown or HTML file online. Live word, character and line counter included. Free, instant and private.',
    h1: 'Convert text to a file',
    intro: 'Paste or type your text, watch the live word and character count, and save it in the format you need.',
    steps: ['Paste or type text', 'Pick a file type and name', 'Generate, preview, download'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'How are words counted?',
        answer: 'Words are groups of characters separated by spaces or line breaks, the same way most word processors count.',
      },
      {
        question: 'What does the HTML option produce?',
        answer:
          'A complete, valid HTML page. Each paragraph becomes a <p> element and special characters are safely escaped.',
      },
    ],
    related: ['qr-code-maker-online', 'image-to-pdf-converter-online', 'pdf-to-image-converter-online'],
  },
  {
    slug: 'qr-code-maker-online',
    name: 'QR Code Maker',
    category: 'text',
    summary: 'Create a crisp QR code for a link or text and download it as PNG.',
    keywords: ['qr', 'qr code generator', 'link', 'url', 'barcode'],
    metaTitle: 'QR Code Maker Online – Free PNG Download, No Expiry',
    metaDescription:
      'Make a QR code for any link or text online. Choose size and colours, preview it and download a PNG. Static codes that never expire. Free, no sign-up.',
    h1: 'Make a QR code',
    intro: 'Type a link or any text, adjust size and colours, then generate a QR code that never expires.',
    steps: ['Enter a link or text', 'Choose size and colours', 'Generate, preview, download PNG'],
    faqs: [
      PRIVACY_FAQ,
      {
        question: 'Do these QR codes expire?',
        answer: 'No. The content is stored directly in the code itself, so it works forever and has no tracking.',
      },
      {
        question: 'Why does my code need a light background?',
        answer:
          'Most scanners expect dark modules on a light background with a clear border (quiet zone). Low-contrast colours may not scan.',
      },
    ],
    related: ['text-to-file-converter-online', 'image-converter-jpg-png-webp-online', 'image-to-pdf-converter-online'],
  },
]

export function getTool(slug: string) {
  return TOOLS.find((tool) => tool.slug === slug)
}

export function getCategory(id: CategoryId) {
  return CATEGORIES.find((category) => category.id === id)!
}

export function toolPath(slug: string) {
  return `/tools/${slug}`
}
