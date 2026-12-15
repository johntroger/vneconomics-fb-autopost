export interface OpenResourceSheetMeta {
  id:
    | 'text-ebooks'
    | 'images-infographics'
    | 'audio-podcasts'
    | 'video-animation'
    | 'interactive-exercises'
    | 'simulations'
    | 'ai-content-creation'
    | 'oer-repositories'
    | 'free-media';
  sheetName: string;
  titleVi: string;
  titleEn: string;
  titleZh: string;
  subtitleVi: string;
  subtitleEn: string;
  subtitleZh: string;
  accent: string;
}

export interface OpenResourceItem {
  id: string;
  sheetId: OpenResourceSheetMeta['id'];
  order: number;
  name: string;
  url: string;
  category: string;
  notes: string;
}

export const OPEN_RESOURCE_SHEETS: OpenResourceSheetMeta[] = [
  {
    "id": "text-ebooks",
    "sheetName": "Text & Ebooks",
    "titleVi": "Văn bản & Ebook",
    "titleEn": "Text & Ebooks",
    "titleZh": "文本与电子书",
    "subtitleVi": "Công cụ mã nguồn mở soạn thảo văn bản, giáo trình và xuất bản sách điện tử.",
    "subtitleEn": "Open-source tools for text authoring, courseware, and ebook publishing.",
    "subtitleZh": "用于文本编写、课件制作与电子书出版的开源工具。",
    "accent": "#146EBE"
  },
  {
    "id": "images-infographics",
    "sheetName": "Images & Infographics",
    "titleVi": "Hình ảnh & Infographic",
    "titleEn": "Images & Infographics",
    "titleZh": "图像与信息图",
    "subtitleVi": "Công cụ thiết kế đồ họa, sơ đồ tư duy và trực quan hóa dữ liệu.",
    "subtitleEn": "Open-source tools for graphics, concept maps, and infographics.",
    "subtitleZh": "用于图形设计、思维导图与数据可视化的开源工具。",
    "accent": "#0EA5E9"
  },
  {
    "id": "audio-podcasts",
    "sheetName": "Audio & Podcasts",
    "titleVi": "Âm thanh & Podcast",
    "titleEn": "Audio & Podcasts",
    "titleZh": "音频与播客",
    "subtitleVi": "Phần mềm thu âm, xử lý âm thanh, chuyển văn bản thành giọng nói và bóc băng.",
    "subtitleEn": "Open-source tools for audio editing, podcasting, TTS, and transcription.",
    "subtitleZh": "用于录音、音频处理、语音合成与转录的开源软件。",
    "accent": "#8B5CF6"
  },
  {
    "id": "video-animation",
    "sheetName": "Video & Animation",
    "titleVi": "Video & Hoạt họa",
    "titleEn": "Video & Animation",
    "titleZh": "视频与动画",
    "subtitleVi": "Công cụ dựng phim, quay màn hình, hoạt hình 2D/3D và lưu trữ video mở.",
    "subtitleEn": "Open-source tools for video editing, screen recording, animation, and hosting.",
    "subtitleZh": "用于视频剪辑、屏幕录制、2D/3D动画与开源视频托管的工具。",
    "accent": "#EC4899"
  },
  {
    "id": "interactive-exercises",
    "sheetName": "Interactive Exercises",
    "titleVi": "Bài tập Tương tác",
    "titleEn": "Interactive Exercises",
    "titleZh": "互动练习",
    "subtitleVi": "Công cụ tạo câu hỏi trắc nghiệm, bài giảng tương tác H5P và trò chơi hóa học tập.",
    "subtitleEn": "Open-source tools for interactive exercises, H5P, quizzes, and gamification.",
    "subtitleZh": "用于创建测验、H5P 互动课件与游戏化学习的开源工具。",
    "accent": "#F59E0B"
  },
  {
    "id": "simulations",
    "sheetName": "Simulations",
    "titleVi": "Mô phỏng & Phòng thí nghiệm ảo",
    "titleEn": "Simulations & Virtual Labs",
    "titleZh": "仿真与虚拟实验室",
    "subtitleVi": "Thư viện mô phỏng khoa học, kinh tế - tài chính và công cụ tự xây dựng mô phỏng.",
    "subtitleEn": "Interactive science/data simulations and tools for building your own virtual labs.",
    "subtitleZh": "科学、经济与数据交互仿真库及自建虚拟实验工具。",
    "accent": "#10B981"
  },
  {
    "id": "ai-content-creation",
    "sheetName": "AI Content Creation",
    "titleVi": "AI Sáng tạo Học liệu",
    "titleEn": "AI Content Creation",
    "titleZh": "AI 教学内容创作",
    "subtitleVi": "Các công cụ AI hỗ trợ biên soạn bài giảng, hình ảnh, âm thanh và video đa phương thức (lưu ý gói miễn phí/trả phí có thể thay đổi).",
    "subtitleEn": "AI tools for creating multimodal learning material (most are proprietary; plans and limits change often).",
    "subtitleZh": "用于多模态教学内容创作的 AI 工具（多数非开源，免费额度与套餐规则可能随时调整）。",
    "accent": "#6366F1"
  },
  {
    "id": "oer-repositories",
    "sheetName": "OER Repositories",
    "titleVi": "Kho Học liệu Mở (OER)",
    "titleEn": "OER Repositories",
    "titleZh": "开放教育资源库 (OER)",
    "subtitleVi": "Thư viện giáo trình mở, khóa học đại học miễn phí và kho tài nguyên giảng dạy toàn cầu (kiểm tra giấy phép trước khi tái sử dụng).",
    "subtitleEn": "Libraries and repositories of Open Educational Resources (check the license of each resource before reuse).",
    "subtitleZh": "全球开放教材、免费大学课程与教学资源库（复用前请核对各资源的许可协议）。",
    "accent": "#0F766E"
  },
  {
    "id": "free-media",
    "sheetName": "Free Media",
    "titleVi": "Kho Media Miễn phí",
    "titleEn": "Free Media",
    "titleZh": "免费媒体素材库",
    "subtitleVi": "Nguồn ảnh, vector, biểu tượng, âm thanh và video miễn phí bản quyền hoặc Creative Commons (kiểm tra điều khoản ghi nguồn/thương mại).",
    "subtitleEn": "Free images, vectors, sounds, music, and footage (check attribution and commercial-use terms).",
    "subtitleZh": "免版税或知识共享 (Creative Commons) 的图片、矢量图、音效与视频素材（请核对署名及商用条款）。",
    "accent": "#D97706"
  }
];

export const OPEN_RESOURCE_CATEGORY_LABELS: Record<string, { vi: string; en: string; zh: string }> = {
  "Ebooks & stories": {
    "vi": "Ebook & Truyện số",
    "en": "Ebooks & stories",
    "zh": "电子书与数字读物"
  },
  "Course authoring": {
    "vi": "Biên soạn giáo trình",
    "en": "Course authoring",
    "zh": "课程与教材编写"
  },
  "Text & writing": {
    "vi": "Văn bản & Viết lách",
    "en": "Text & writing",
    "zh": "文本与写作"
  },
  "Graphics & design": {
    "vi": "Đồ họa & Thiết kế",
    "en": "Graphics & design",
    "zh": "图形与设计"
  },
  "Infographics & posters": {
    "vi": "Infographic & Poster",
    "en": "Infographics & posters",
    "zh": "信息图与海报"
  },
  "Concept maps": {
    "vi": "Sơ đồ tư duy",
    "en": "Concept maps",
    "zh": "思维导图"
  },
  "AI tools": {
    "vi": "Công cụ AI",
    "en": "AI tools",
    "zh": "AI 工具"
  },
  "Audio & podcasts": {
    "vi": "Âm thanh & Podcast",
    "en": "Audio & podcasts",
    "zh": "音频与播客"
  },
  "Video & animation": {
    "vi": "Video & Hoạt họa",
    "en": "Video & animation",
    "zh": "视频与动画"
  },
  "Interactive content (e.g. H5P)": {
    "vi": "Nội dung tương tác (H5P)",
    "en": "Interactive content (e.g. H5P)",
    "zh": "互动内容 (H5P)"
  },
  "Quizzes & assessment": {
    "vi": "Trắc nghiệm & Đánh giá",
    "en": "Quizzes & assessment",
    "zh": "测验与评估"
  },
  "Gamification": {
    "vi": "Trò chơi hóa (Gamification)",
    "en": "Gamification",
    "zh": "游戏化学习"
  },
  "Programming": {
    "vi": "Lập trình giáo dục",
    "en": "Programming",
    "zh": "教育编程"
  },
  "Simulations & virtual labs": {
    "vi": "Mô phỏng & Lab ảo",
    "en": "Simulations & virtual labs",
    "zh": "仿真与虚拟实验"
  },
  "Presentations": {
    "vi": "Trình chiếu & Slide",
    "en": "Presentations",
    "zh": "演示与幻灯片"
  },
  "OER repositories": {
    "vi": "Kho học liệu mở (OER)",
    "en": "OER repositories",
    "zh": "开放教育资源库 (OER)"
  },
  "Free media (images, sounds, video)": {
    "vi": "Media miễn phí",
    "en": "Free media (images, sounds, video)",
    "zh": "免费媒体素材"
  }
};

export const OPEN_RESOURCE_ITEMS: OpenResourceItem[] = [
  {
    "id": "text-ebooks-1",
    "sheetId": "text-ebooks",
    "order": 1,
    "name": "Sigil",
    "url": "https://sigil-ebook.com",
    "category": "Ebooks & stories",
    "notes": "EPUB 2/3 editor (WYSIWYG and code view) · GPLv3"
  },
  {
    "id": "text-ebooks-2",
    "sheetId": "text-ebooks",
    "order": 2,
    "name": "Calibre",
    "url": "https://calibre-ebook.com",
    "category": "Ebooks & stories",
    "notes": "Convert, edit and manage ebooks (EPUB, PDF, MOBI) · GPLv3"
  },
  {
    "id": "text-ebooks-3",
    "sheetId": "text-ebooks",
    "order": 3,
    "name": "Pressbooks",
    "url": "https://pressbooks.org",
    "category": "Ebooks & stories",
    "notes": "Platform for open textbooks (OER) on the web, EPUB and PDF, built on WordPress · GPL"
  },
  {
    "id": "text-ebooks-4",
    "sheetId": "text-ebooks",
    "order": 4,
    "name": "PreTeXt",
    "url": "https://pretextbook.org",
    "category": "Ebooks & stories",
    "notes": "Open textbooks (mainly STEM): HTML, PDF, EPUB, Braille · GPL"
  },
  {
    "id": "text-ebooks-5",
    "sheetId": "text-ebooks",
    "order": 5,
    "name": "Quarto",
    "url": "https://quarto.org",
    "category": "Ebooks & stories",
    "notes": "Books and articles from Markdown to HTML, PDF, EPUB, Word · MIT"
  },
  {
    "id": "text-ebooks-6",
    "sheetId": "text-ebooks",
    "order": 6,
    "name": "Jupyter Book",
    "url": "https://jupyterbook.org",
    "category": "Ebooks & stories",
    "notes": "Online books from Markdown and Jupyter notebooks · BSD"
  },
  {
    "id": "text-ebooks-7",
    "sheetId": "text-ebooks",
    "order": 7,
    "name": "Bookdown",
    "url": "https://bookdown.org",
    "category": "Ebooks & stories",
    "notes": "Books with R Markdown to HTML, PDF, EPUB · GPLv3"
  },
  {
    "id": "text-ebooks-8",
    "sheetId": "text-ebooks",
    "order": 8,
    "name": "mdBook",
    "url": "https://rust-lang.github.io/mdBook/",
    "category": "Ebooks & stories",
    "notes": "Online books from Markdown files · MPL-2.0"
  },
  {
    "id": "text-ebooks-9",
    "sheetId": "text-ebooks",
    "order": 9,
    "name": "Booktype",
    "url": "https://github.com/booktype/Booktype",
    "category": "Ebooks & stories",
    "notes": "Collaborative book production (EPUB, PDF); no longer developed · AGPLv3"
  },
  {
    "id": "text-ebooks-10",
    "sheetId": "text-ebooks",
    "order": 10,
    "name": "Twine",
    "url": "https://twinery.org",
    "category": "Ebooks & stories",
    "notes": "Interactive branching stories (HTML) · GPLv3"
  },
  {
    "id": "text-ebooks-11",
    "sheetId": "text-ebooks",
    "order": 11,
    "name": "Scribus",
    "url": "https://www.scribus.net",
    "category": "Ebooks & stories",
    "notes": "Desktop publishing for print and PDF books · GPL"
  },
  {
    "id": "text-ebooks-12",
    "sheetId": "text-ebooks",
    "order": 12,
    "name": "Paged.js",
    "url": "https://pagedjs.org",
    "category": "Ebooks & stories",
    "notes": "Turns HTML/CSS into print-ready PDF · MIT"
  },
  {
    "id": "text-ebooks-13",
    "sheetId": "text-ebooks",
    "order": 13,
    "name": "Ace by DAISY",
    "url": "https://Ace by DAISY",
    "category": "Ebooks & stories",
    "notes": "EPUB accessibility checker · MIT"
  },
  {
    "id": "text-ebooks-14",
    "sheetId": "text-ebooks",
    "order": 14,
    "name": "eXeLearning",
    "url": "https://exelearning.net",
    "category": "Course authoring",
    "notes": "Learning resources with text and activities; exports SCORM, HTML, EPUB3 · AGPL"
  },
  {
    "id": "text-ebooks-15",
    "sheetId": "text-ebooks",
    "order": 15,
    "name": "LibreOffice Writer",
    "url": "https://www.libreoffice.org",
    "category": "Text & writing",
    "notes": "Word processor with PDF and EPUB export · MPL-2.0"
  },
  {
    "id": "text-ebooks-16",
    "sheetId": "text-ebooks",
    "order": 16,
    "name": "Pandoc",
    "url": "https://pandoc.org",
    "category": "Text & writing",
    "notes": "Converts between formats (Markdown, DOCX, EPUB, HTML, LaTeX) · GPL"
  },
  {
    "id": "text-ebooks-17",
    "sheetId": "text-ebooks",
    "order": 17,
    "name": "Zettlr",
    "url": "https://www.zettlr.com",
    "category": "Text & writing",
    "notes": "Markdown editor for long texts, with citations · GPLv3"
  },
  {
    "id": "text-ebooks-18",
    "sheetId": "text-ebooks",
    "order": 18,
    "name": "ghostwriter",
    "url": "https://ghostwriter.kde.org",
    "category": "Text & writing",
    "notes": "Distraction-free Markdown editor · GPLv3"
  },
  {
    "id": "text-ebooks-19",
    "sheetId": "text-ebooks",
    "order": 19,
    "name": "Manuskript",
    "url": "https://www.theologeek.ch/manuskript/",
    "category": "Text & writing",
    "notes": "Planning and writing long texts and books · GPLv3"
  },
  {
    "id": "text-ebooks-20",
    "sheetId": "text-ebooks",
    "order": 20,
    "name": "novelWriter",
    "url": "https://novelwriter.io",
    "category": "Text & writing",
    "notes": "Long-form writing split into many small files · GPLv3"
  },
  {
    "id": "text-ebooks-21",
    "sheetId": "text-ebooks",
    "order": 21,
    "name": "Typst",
    "url": "https://github.com/typst/typst",
    "category": "Text & writing",
    "notes": "Typesetting (LaTeX alternative); the compiler is open source, the web app is not · Apache-2.0"
  },
  {
    "id": "text-ebooks-22",
    "sheetId": "text-ebooks",
    "order": 22,
    "name": "LyX",
    "url": "https://www.lyx.org",
    "category": "Text & writing",
    "notes": "Document editor built on LaTeX (WYSIWYM) · GPL"
  },
  {
    "id": "text-ebooks-23",
    "sheetId": "text-ebooks",
    "order": 23,
    "name": "TeXstudio",
    "url": "https://www.texstudio.org",
    "category": "Text & writing",
    "notes": "LaTeX writing environment · GPL"
  },
  {
    "id": "text-ebooks-24",
    "sheetId": "text-ebooks",
    "order": 24,
    "name": "Overleaf Community Edition",
    "url": "https://github.com/overleaf/overleaf",
    "category": "Text & writing",
    "notes": "Collaborative LaTeX on your own server · AGPLv3"
  },
  {
    "id": "text-ebooks-25",
    "sheetId": "text-ebooks",
    "order": 25,
    "name": "Etherpad",
    "url": "https://etherpad.org",
    "category": "Text & writing",
    "notes": "Real-time collaborative writing · Apache-2.0"
  },
  {
    "id": "text-ebooks-26",
    "sheetId": "text-ebooks",
    "order": 26,
    "name": "CryptPad",
    "url": "https://cryptpad.org",
    "category": "Text & writing",
    "notes": "Encrypted collaborative documents · AGPLv3"
  },
  {
    "id": "text-ebooks-27",
    "sheetId": "text-ebooks",
    "order": 27,
    "name": "BookStack",
    "url": "https://www.bookstackapp.com",
    "category": "Text & writing",
    "notes": "Wiki organized as books, chapters and pages · MIT"
  },
  {
    "id": "text-ebooks-28",
    "sheetId": "text-ebooks",
    "order": 28,
    "name": "MkDocs",
    "url": "https://www.mkdocs.org",
    "category": "Text & writing",
    "notes": "Documentation or notes websites from Markdown · BSD"
  },
  {
    "id": "text-ebooks-29",
    "sheetId": "text-ebooks",
    "order": 29,
    "name": "Sphinx",
    "url": "https://www.sphinx-doc.org",
    "category": "Text & writing",
    "notes": "Documentation and books to HTML, PDF, EPUB · BSD"
  },
  {
    "id": "text-ebooks-30",
    "sheetId": "text-ebooks",
    "order": 30,
    "name": "Asciidoctor",
    "url": "https://asciidoctor.org",
    "category": "Text & writing",
    "notes": "AsciiDoc texts to HTML, PDF, EPUB · MIT"
  },
  {
    "id": "images-infographics-1",
    "sheetId": "images-infographics",
    "order": 1,
    "name": "GIMP",
    "url": "https://www.gimp.org",
    "category": "Graphics & design",
    "notes": "Photo and image editing (raster) · GPLv3"
  },
  {
    "id": "images-infographics-2",
    "sheetId": "images-infographics",
    "order": 2,
    "name": "Inkscape",
    "url": "https://inkscape.org",
    "category": "Infographics & posters",
    "notes": "Vector graphics (SVG): infographics, posters, icons · GPL"
  },
  {
    "id": "images-infographics-3",
    "sheetId": "images-infographics",
    "order": 3,
    "name": "Krita",
    "url": "https://krita.org",
    "category": "Graphics & design",
    "notes": "Digital painting and illustration · GPLv3"
  },
  {
    "id": "images-infographics-4",
    "sheetId": "images-infographics",
    "order": 4,
    "name": "Pinta",
    "url": "https://www.pinta-project.com",
    "category": "Graphics & design",
    "notes": "Simple image editing, good for beginners · MIT"
  },
  {
    "id": "images-infographics-5",
    "sheetId": "images-infographics",
    "order": 5,
    "name": "miniPaint",
    "url": "https://github.com/viliusle/miniPaint",
    "category": "Graphics & design",
    "notes": "Image editing in the browser, no installation · MIT"
  },
  {
    "id": "images-infographics-6",
    "sheetId": "images-infographics",
    "order": 6,
    "name": "Penpot",
    "url": "https://penpot.app",
    "category": "Infographics & posters",
    "notes": "Design in the browser (Figma alternative): posters, cards, screens · MPL-2.0"
  },
  {
    "id": "images-infographics-7",
    "sheetId": "images-infographics",
    "order": 7,
    "name": "Graphite",
    "url": "https://graphite.rs",
    "category": "Graphics & design",
    "notes": "Vector graphics in the browser; alpha version · Apache-2.0"
  },
  {
    "id": "images-infographics-8",
    "sheetId": "images-infographics",
    "order": 8,
    "name": "LibreOffice Draw",
    "url": "https://www.libreoffice.org/discover/draw/",
    "category": "Infographics & posters",
    "notes": "Diagrams, posters and simple infographics · MPL-2.0"
  },
  {
    "id": "images-infographics-9",
    "sheetId": "images-infographics",
    "order": 9,
    "name": "Scribus",
    "url": "https://www.scribus.net",
    "category": "Infographics & posters",
    "notes": "Layout of posters and leaflets for print or PDF · GPL"
  },
  {
    "id": "images-infographics-10",
    "sheetId": "images-infographics",
    "order": 10,
    "name": "RAWGraphs",
    "url": "https://www.rawgraphs.io",
    "category": "Infographics & posters",
    "notes": "Charts from spreadsheet data, export to SVG/PNG; data stays in the browser · Apache-2.0"
  },
  {
    "id": "images-infographics-11",
    "sheetId": "images-infographics",
    "order": 11,
    "name": "draw.io (diagrams.net)",
    "url": "https://www.drawio.com",
    "category": "Concept maps",
    "notes": "Flowcharts, diagrams, concept maps · Apache-2.0"
  },
  {
    "id": "images-infographics-12",
    "sheetId": "images-infographics",
    "order": 12,
    "name": "Excalidraw",
    "url": "https://excalidraw.com",
    "category": "Concept maps",
    "notes": "Hand-drawn style sketches and diagrams; collaborative · MIT"
  },
  {
    "id": "images-infographics-13",
    "sheetId": "images-infographics",
    "order": 13,
    "name": "Mermaid",
    "url": "https://mermaid.js.org",
    "category": "Concept maps",
    "notes": "Diagrams written as text (flowcharts, timelines, mind maps) · MIT"
  },
  {
    "id": "images-infographics-14",
    "sheetId": "images-infographics",
    "order": 14,
    "name": "Freeplane",
    "url": "https://docs.freeplane.org",
    "category": "Concept maps",
    "notes": "Mind maps · GPL"
  },
  {
    "id": "images-infographics-15",
    "sheetId": "images-infographics",
    "order": 15,
    "name": "darktable",
    "url": "https://www.darktable.org",
    "category": "Graphics & design",
    "notes": "RAW photo editing · GPLv3"
  },
  {
    "id": "images-infographics-16",
    "sheetId": "images-infographics",
    "order": 16,
    "name": "Flameshot",
    "url": "https://flameshot.org",
    "category": "Graphics & design",
    "notes": "Screenshots with annotation (arrows, boxes, text) · GPLv3"
  },
  {
    "id": "images-infographics-17",
    "sheetId": "images-infographics",
    "order": 17,
    "name": "ImageMagick",
    "url": "https://imagemagick.org",
    "category": "Graphics & design",
    "notes": "Batch conversion and resizing of images (command line) · ImageMagick License"
  },
  {
    "id": "images-infographics-18",
    "sheetId": "images-infographics",
    "order": 18,
    "name": "Upscayl",
    "url": "https://upscayl.org",
    "category": "AI tools",
    "notes": "AI image upscaling, runs locally · AGPLv3"
  },
  {
    "id": "audio-podcasts-1",
    "sheetId": "audio-podcasts",
    "order": 1,
    "name": "Audacity",
    "url": "https://www.audacityteam.org",
    "category": "Audio & podcasts",
    "notes": "Audio recording and editing, the standard tool for podcasts · GPL"
  },
  {
    "id": "audio-podcasts-2",
    "sheetId": "audio-podcasts",
    "order": 2,
    "name": "Tenacity",
    "url": "https://tenacityaudio.org",
    "category": "Audio & podcasts",
    "notes": "Audacity fork without telemetry; codebase currently being updated · GPL"
  },
  {
    "id": "audio-podcasts-3",
    "sheetId": "audio-podcasts",
    "order": 3,
    "name": "Ardour",
    "url": "https://ardour.org",
    "category": "Audio & podcasts",
    "notes": "Multitrack recording and mixing (DAW); ready-made installers ask for a small contribution · GPLv2"
  },
  {
    "id": "audio-podcasts-4",
    "sheetId": "audio-podcasts",
    "order": 4,
    "name": "LMMS",
    "url": "https://lmms.io",
    "category": "Audio & podcasts",
    "notes": "Music production, jingles and background music · GPLv2"
  },
  {
    "id": "audio-podcasts-5",
    "sheetId": "audio-podcasts",
    "order": 5,
    "name": "MuseScore Studio",
    "url": "https://musescore.org",
    "category": "Audio & podcasts",
    "notes": "Music notation and playback · GPLv3"
  },
  {
    "id": "audio-podcasts-6",
    "sheetId": "audio-podcasts",
    "order": 6,
    "name": "OBS Studio",
    "url": "https://obsproject.com",
    "category": "Audio & podcasts",
    "notes": "Recording and live streaming, suitable for video podcasts · GPLv2"
  },
  {
    "id": "audio-podcasts-7",
    "sheetId": "audio-podcasts",
    "order": 7,
    "name": "FFmpeg",
    "url": "https://ffmpeg.org",
    "category": "Audio & podcasts",
    "notes": "Audio and video format conversion (command line) · LGPL/GPL"
  },
  {
    "id": "audio-podcasts-8",
    "sheetId": "audio-podcasts",
    "order": 8,
    "name": "eSpeak NG",
    "url": "https://github.com/espeak-ng/espeak-ng",
    "category": "Audio & podcasts",
    "notes": "Text-to-speech in many languages, including Greek; robotic sound · GPLv3"
  },
  {
    "id": "audio-podcasts-9",
    "sheetId": "audio-podcasts",
    "order": 9,
    "name": "Castopod",
    "url": "https://castopod.org",
    "category": "Audio & podcasts",
    "notes": "Podcast hosting and publishing with RSS on your own server · AGPLv3"
  },
  {
    "id": "audio-podcasts-10",
    "sheetId": "audio-podcasts",
    "order": 10,
    "name": "Podlove Publisher",
    "url": "https://podlove.org",
    "category": "Audio & podcasts",
    "notes": "WordPress plugin for publishing podcasts · MIT"
  },
  {
    "id": "audio-podcasts-11",
    "sheetId": "audio-podcasts",
    "order": 11,
    "name": "Whisper",
    "url": "https://github.com/openai/whisper",
    "category": "AI tools",
    "notes": "Speech recognition and transcription, supports Greek · MIT"
  },
  {
    "id": "audio-podcasts-12",
    "sheetId": "audio-podcasts",
    "order": 12,
    "name": "Buzz",
    "url": "https://github.com/chidiwilliams/buzz",
    "category": "AI tools",
    "notes": "Offline transcription with Whisper, exports SRT/VTT subtitles · MIT"
  },
  {
    "id": "video-animation-1",
    "sheetId": "video-animation",
    "order": 1,
    "name": "Kdenlive",
    "url": "https://kdenlive.org",
    "category": "Video & animation",
    "notes": "Multitrack video editing with effects and subtitles · GPL"
  },
  {
    "id": "video-animation-2",
    "sheetId": "video-animation",
    "order": 2,
    "name": "Shotcut",
    "url": "https://shotcut.org",
    "category": "Video & animation",
    "notes": "Video editing, easy for beginners · GPLv3"
  },
  {
    "id": "video-animation-3",
    "sheetId": "video-animation",
    "order": 3,
    "name": "OpenShot",
    "url": "https://www.openshot.org",
    "category": "Video & animation",
    "notes": "Simple video editing, suitable for students too · GPLv3"
  },
  {
    "id": "video-animation-4",
    "sheetId": "video-animation",
    "order": 4,
    "name": "LosslessCut",
    "url": "https://github.com/mifi/lossless-cut",
    "category": "Video & animation",
    "notes": "Fast video trimming without quality loss · GPLv2"
  },
  {
    "id": "video-animation-5",
    "sheetId": "video-animation",
    "order": 5,
    "name": "OBS Studio",
    "url": "https://obsproject.com",
    "category": "Video & animation",
    "notes": "Screen and camera recording for video lessons, live streaming · GPLv2"
  },
  {
    "id": "video-animation-6",
    "sheetId": "video-animation",
    "order": 6,
    "name": "ShareX",
    "url": "https://getsharex.com",
    "category": "Video & animation",
    "notes": "Screen recording to video/GIF and screenshots (Windows only) · GPLv3"
  },
  {
    "id": "video-animation-7",
    "sheetId": "video-animation",
    "order": 7,
    "name": "HandBrake",
    "url": "https://handbrake.fr",
    "category": "Video & animation",
    "notes": "Video compression and conversion (e.g. for uploading to an LMS) · GPLv2"
  },
  {
    "id": "video-animation-8",
    "sheetId": "video-animation",
    "order": 8,
    "name": "VLC",
    "url": "https://www.videolan.org",
    "category": "Video & animation",
    "notes": "Playback and simple video conversion · GPLv2"
  },
  {
    "id": "video-animation-9",
    "sheetId": "video-animation",
    "order": 9,
    "name": "Subtitle Edit",
    "url": "https://www.nikse.dk/subtitleedit",
    "category": "Video & animation",
    "notes": "Creating and syncing subtitles (mainly Windows) · GPLv3"
  },
  {
    "id": "video-animation-10",
    "sheetId": "video-animation",
    "order": 10,
    "name": "Blender",
    "url": "https://www.blender.org",
    "category": "Video & animation",
    "notes": "3D modeling and animation, also includes video editing · GPL"
  },
  {
    "id": "video-animation-11",
    "sheetId": "video-animation",
    "order": 11,
    "name": "Synfig Studio",
    "url": "https://www.synfig.org",
    "category": "Video & animation",
    "notes": "2D animation with vector graphics and bones · GPLv3"
  },
  {
    "id": "video-animation-12",
    "sheetId": "video-animation",
    "order": 12,
    "name": "Pencil2D",
    "url": "https://www.pencil2d.org",
    "category": "Video & animation",
    "notes": "Simple frame-by-frame hand-drawn animation, good for students · GPLv2"
  },
  {
    "id": "video-animation-13",
    "sheetId": "video-animation",
    "order": 13,
    "name": "OpenToonz",
    "url": "https://opentoonz.github.io",
    "category": "Video & animation",
    "notes": "Professional 2D animation · BSD"
  },
  {
    "id": "video-animation-14",
    "sheetId": "video-animation",
    "order": 14,
    "name": "Glaxnimate",
    "url": "https://apps.kde.org/glaxnimate/",
    "category": "Video & animation",
    "notes": "Vector animation and motion design; exports Lottie, GIF/WebP, video · GPL"
  },
  {
    "id": "video-animation-15",
    "sheetId": "video-animation",
    "order": 15,
    "name": "Manim",
    "url": "https://www.manim.community",
    "category": "Video & animation",
    "notes": "Math animations written in Python · MIT"
  },
  {
    "id": "video-animation-16",
    "sheetId": "video-animation",
    "order": 16,
    "name": "Motion Canvas",
    "url": "https://motioncanvas.io",
    "category": "Video & animation",
    "notes": "Explainer animations written in TypeScript · MIT"
  },
  {
    "id": "video-animation-17",
    "sheetId": "video-animation",
    "order": 17,
    "name": "PeerTube",
    "url": "https://joinpeertube.org",
    "category": "Video & animation",
    "notes": "Video hosting on your own server (YouTube alternative) · AGPLv3"
  },
  {
    "id": "interactive-exercises-1",
    "sheetId": "interactive-exercises",
    "order": 1,
    "name": "H5P",
    "url": "https://h5p.org",
    "category": "Interactive content (e.g. H5P)",
    "notes": "Interactive exercises (quizzes, drag and drop, interactive video); embeds in Moodle · MIT"
  },
  {
    "id": "interactive-exercises-2",
    "sheetId": "interactive-exercises",
    "order": 2,
    "name": "Xerte Online Toolkits",
    "url": "https://www.xerte.org.uk",
    "category": "Interactive content (e.g. H5P)",
    "notes": "Interactive learning materials built in the browser, with a focus on accessibility · Apache-2.0"
  },
  {
    "id": "interactive-exercises-3",
    "sheetId": "interactive-exercises",
    "order": 3,
    "name": "Adapt Learning",
    "url": "https://www.adaptlearning.org",
    "category": "Interactive content (e.g. H5P)",
    "notes": "Responsive e-learning courses with interactive components, SCORM export · GPLv3"
  },
  {
    "id": "interactive-exercises-4",
    "sheetId": "interactive-exercises",
    "order": 4,
    "name": "JClic",
    "url": "https://projectes.xtec.cat/clic/en/",
    "category": "Interactive content (e.g. H5P)",
    "notes": "Puzzles, matching, crosswords, text exercises; Moodle module · GPL/EUPL"
  },
  {
    "id": "interactive-exercises-5",
    "sheetId": "interactive-exercises",
    "order": 5,
    "name": "ClassQuiz",
    "url": "https://github.com/mawoka-myblock/ClassQuiz",
    "category": "Quizzes & assessment",
    "notes": "Live classroom quizzes like Kahoot, self-hosted or at classquiz.de · MPL-2.0"
  },
  {
    "id": "interactive-exercises-6",
    "sheetId": "interactive-exercises",
    "order": 6,
    "name": "Moodle Quiz",
    "url": "https://moodle.org",
    "category": "Quizzes & assessment",
    "notes": "Moodle's quiz activity with a question bank · GPLv3"
  },
  {
    "id": "interactive-exercises-7",
    "sheetId": "interactive-exercises",
    "order": 7,
    "name": "TAO",
    "url": "https://www.taotesting.com",
    "category": "Quizzes & assessment",
    "notes": "Online assessment platform based on the QTI standard · GPLv2"
  },
  {
    "id": "interactive-exercises-8",
    "sheetId": "interactive-exercises",
    "order": 8,
    "name": "LimeSurvey Community Edition",
    "url": "https://www.limesurvey.org",
    "category": "Quizzes & assessment",
    "notes": "Surveys and tests on your own server · GPL"
  },
  {
    "id": "interactive-exercises-9",
    "sheetId": "interactive-exercises",
    "order": 9,
    "name": "GDevelop",
    "url": "https://gdevelop.io",
    "category": "Gamification",
    "notes": "Educational game creation without code · MIT"
  },
  {
    "id": "interactive-exercises-10",
    "sheetId": "interactive-exercises",
    "order": 10,
    "name": "Scratch",
    "url": "https://scratch.mit.edu",
    "category": "Programming",
    "notes": "Block-based programming for interactive stories and games · BSD-3"
  },
  {
    "id": "interactive-exercises-11",
    "sheetId": "interactive-exercises",
    "order": 11,
    "name": "Snap!",
    "url": "https://snap.berkeley.edu",
    "category": "Programming",
    "notes": "Block-based programming for more advanced students · AGPLv3"
  },
  {
    "id": "simulations-1",
    "sheetId": "simulations",
    "order": 1,
    "name": "PhET Interactive Simulations",
    "url": "https://phet.colorado.edu",
    "category": "Simulations & virtual labs",
    "notes": "Physics, chemistry and math simulations, many in Greek; code GPLv3, simulations CC BY"
  },
  {
    "id": "simulations-2",
    "sheetId": "simulations",
    "order": 2,
    "name": "Step",
    "url": "https://apps.kde.org/step/",
    "category": "Simulations & virtual labs",
    "notes": "Interactive physics simulator (KDE) · GPL"
  },
  {
    "id": "simulations-3",
    "sheetId": "simulations",
    "order": 3,
    "name": "Open Source Physics / EJS",
    "url": "https://www.compadre.org/osp/",
    "category": "Simulations & virtual labs",
    "notes": "Create: physics simulation collection and authoring tool (Easy JavaScript Simulations) · GPL"
  },
  {
    "id": "simulations-4",
    "sheetId": "simulations",
    "order": 4,
    "name": "CircuitJS (Falstad)",
    "url": "https://www.falstad.com/circuit/",
    "category": "Simulations & virtual labs",
    "notes": "Electric circuit simulation in the browser · GPLv2"
  },
  {
    "id": "simulations-5",
    "sheetId": "simulations",
    "order": 5,
    "name": "Logisim-evolution",
    "url": "https://github.com/logisim-evolution/logisim-evolution",
    "category": "Simulations & virtual labs",
    "notes": "Design and simulation of digital circuits (logic gates) · GPLv3"
  },
  {
    "id": "simulations-6",
    "sheetId": "simulations",
    "order": 6,
    "name": "Stellarium",
    "url": "https://stellarium.org",
    "category": "Simulations & virtual labs",
    "notes": "Planetarium on the computer or in the browser · GPLv2"
  },
  {
    "id": "simulations-7",
    "sheetId": "simulations",
    "order": 7,
    "name": "NetLogo",
    "url": "https://ccl.northwestern.edu/netlogo/",
    "category": "Simulations & virtual labs",
    "notes": "Create: agent-based models (ecosystems, epidemics) in a simple language; ready model library · GPL"
  },
  {
    "id": "simulations-8",
    "sheetId": "simulations",
    "order": 8,
    "name": "Avogadro",
    "url": "https://two.avogadro.cc",
    "category": "Simulations & virtual labs",
    "notes": "Molecular modeling and 3D visualization · BSD-3"
  },
  {
    "id": "simulations-9",
    "sheetId": "simulations",
    "order": 9,
    "name": "Webots",
    "url": "https://cyberbotics.com",
    "category": "Simulations & virtual labs",
    "notes": "Create: 3D robot simulations · Apache-2.0"
  },
  {
    "id": "simulations-10",
    "sheetId": "simulations",
    "order": 10,
    "name": "GNS3",
    "url": "https://www.gns3.com",
    "category": "Simulations & virtual labs",
    "notes": "Computer network simulation (routers, switches) · GPLv3"
  },
  {
    "id": "simulations-11",
    "sheetId": "simulations",
    "order": 11,
    "name": "GeoGebra",
    "url": "https://www.geogebra.org",
    "category": "Simulations & virtual labs",
    "notes": "Create: interactive math and physics simulations with sliders; large shared library · Free for non-commercial use, not open source"
  },
  {
    "id": "simulations-12",
    "sheetId": "simulations",
    "order": 12,
    "name": "GlowScript VPython",
    "url": "https://glowscript.org",
    "category": "Simulations & virtual labs",
    "notes": "Create: 3D physics simulations in Python, in the browser · Open source (CC BY 4.0)"
  },
  {
    "id": "simulations-13",
    "sheetId": "simulations",
    "order": 13,
    "name": "p5.js",
    "url": "https://p5js.org",
    "category": "Simulations & virtual labs",
    "notes": "Create: interactive sketches and simulations in JavaScript, with an online editor · LGPL"
  },
  {
    "id": "simulations-14",
    "sheetId": "simulations",
    "order": 14,
    "name": "Insight Maker",
    "url": "https://insightmaker.com",
    "category": "Simulations & virtual labs",
    "notes": "Create: system dynamics and agent-based models in the browser · Free, Insight Maker Public License (based on AGPL)"
  },
  {
    "id": "simulations-15",
    "sheetId": "simulations",
    "order": 15,
    "name": "Tracker",
    "url": "https://physlets.org/tracker/",
    "category": "Simulations & virtual labs",
    "notes": "Create: video analysis and modeling of real motion (Open Source Physics) · GPL"
  },
  {
    "id": "simulations-16",
    "sheetId": "simulations",
    "order": 16,
    "name": "JupyterLite",
    "url": "https://jupyterlite.readthedocs.io",
    "category": "Simulations & virtual labs",
    "notes": "Create: Python notebooks in the browser for interactive simulations with widgets · BSD-3"
  },
  {
    "id": "simulations-17",
    "sheetId": "simulations",
    "order": 17,
    "name": "Godot Engine",
    "url": "https://godotengine.org",
    "category": "Simulations & virtual labs",
    "notes": "Create: 2D/3D virtual labs and interactive simulations with a game engine · MIT"
  },
  {
    "id": "simulations-18",
    "sheetId": "simulations",
    "order": 18,
    "name": "Algodoo",
    "url": "https://www.algodoo.com",
    "category": "Simulations & virtual labs",
    "notes": "Create: 2D physics sandbox where students build their own experiments · Free, not open source"
  },
  {
    "id": "simulations-19",
    "sheetId": "simulations",
    "order": 19,
    "name": "Cisco Packet Tracer",
    "url": "https://www.netacad.com/cisco-packet-tracer",
    "category": "Simulations & virtual labs",
    "notes": "Create: network design and simulation · Free with a NetAcad account, not open source"
  },
  {
    "id": "ai-content-creation-1",
    "sheetId": "ai-content-creation",
    "order": 1,
    "name": "Claude",
    "url": "https://claude.ai",
    "category": "AI tools",
    "notes": "General assistant: texts, worksheets, slides, documents, interactive HTML pages · Free plan + paid"
  },
  {
    "id": "ai-content-creation-2",
    "sheetId": "ai-content-creation",
    "order": 2,
    "name": "ChatGPT",
    "url": "https://chatgpt.com",
    "category": "AI tools",
    "notes": "General assistant: texts, images, files, voice · Free plan + paid"
  },
  {
    "id": "ai-content-creation-3",
    "sheetId": "ai-content-creation",
    "order": 3,
    "name": "Gemini",
    "url": "https://gemini.google.com",
    "category": "AI tools",
    "notes": "General assistant integrated with Google Workspace; images and video (Veo) · Free plan + paid"
  },
  {
    "id": "ai-content-creation-4",
    "sheetId": "ai-content-creation",
    "order": 4,
    "name": "Microsoft Copilot",
    "url": "https://copilot.microsoft.com",
    "category": "AI tools",
    "notes": "General assistant; inside Word/PowerPoint with Microsoft 365 · Free plan + paid"
  },
  {
    "id": "ai-content-creation-5",
    "sheetId": "ai-content-creation",
    "order": 5,
    "name": "NotebookLM",
    "url": "https://notebooklm.google.com",
    "category": "AI tools",
    "notes": "From your own sources: audio and video overviews, slide decks (PPTX export), infographics, mind maps, quizzes, flashcards · Free with limits + paid"
  },
  {
    "id": "ai-content-creation-6",
    "sheetId": "ai-content-creation",
    "order": 6,
    "name": "Gamma",
    "url": "https://gamma.app",
    "category": "Presentations",
    "notes": "Presentations, documents and web pages from a prompt or a file · Free credits + paid"
  },
  {
    "id": "ai-content-creation-7",
    "sheetId": "ai-content-creation",
    "order": 7,
    "name": "Canva (Magic Studio)",
    "url": "https://www.canva.com/education/",
    "category": "Presentations",
    "notes": "Presentations, posters, video with AI features; free for teachers and students via Canva for Education"
  },
  {
    "id": "ai-content-creation-8",
    "sheetId": "ai-content-creation",
    "order": 8,
    "name": "Beautiful.ai",
    "url": "https://www.beautiful.ai",
    "category": "Presentations",
    "notes": "Presentations with automatic layout · Trial + paid"
  },
  {
    "id": "ai-content-creation-9",
    "sheetId": "ai-content-creation",
    "order": 9,
    "name": "SlidesAI",
    "url": "https://www.slidesai.io",
    "category": "Presentations",
    "notes": "Google Slides add-on: slides from text · Free plan + paid"
  },
  {
    "id": "ai-content-creation-10",
    "sheetId": "ai-content-creation",
    "order": 10,
    "name": "Prezi AI",
    "url": "https://prezi.com",
    "category": "Presentations",
    "notes": "Non-linear zooming presentations with AI · Free plan + paid"
  },
  {
    "id": "ai-content-creation-11",
    "sheetId": "ai-content-creation",
    "order": 11,
    "name": "Napkin AI",
    "url": "https://www.napkin.ai",
    "category": "Infographics & posters",
    "notes": "Turns text into diagrams, flowcharts, infographics; 60+ languages · Free plan with watermark + paid"
  },
  {
    "id": "ai-content-creation-12",
    "sheetId": "ai-content-creation",
    "order": 12,
    "name": "Adobe Firefly",
    "url": "https://firefly.adobe.com",
    "category": "Graphics & design",
    "notes": "Image generation and editing · Free credits + paid"
  },
  {
    "id": "ai-content-creation-13",
    "sheetId": "ai-content-creation",
    "order": 13,
    "name": "Ideogram",
    "url": "https://ideogram.ai",
    "category": "Graphics & design",
    "notes": "Image generation, good with text inside images · Free plan + paid"
  },
  {
    "id": "ai-content-creation-14",
    "sheetId": "ai-content-creation",
    "order": 14,
    "name": "Midjourney",
    "url": "https://www.midjourney.com",
    "category": "Graphics & design",
    "notes": "High-quality artistic image generation · Paid only"
  },
  {
    "id": "ai-content-creation-15",
    "sheetId": "ai-content-creation",
    "order": 15,
    "name": "ComfyUI",
    "url": "https://www.comfy.org",
    "category": "Graphics & design",
    "notes": "Local image/video generation with open models (Stable Diffusion, FLUX, Wan); needs a strong GPU · Open source GPLv3"
  },
  {
    "id": "ai-content-creation-16",
    "sheetId": "ai-content-creation",
    "order": 16,
    "name": "Krita AI Diffusion",
    "url": "https://github.com/Acly/krita-ai-diffusion",
    "category": "Graphics & design",
    "notes": "Krita plugin for local image generation and inpainting · Open source GPLv3"
  },
  {
    "id": "ai-content-creation-17",
    "sheetId": "ai-content-creation",
    "order": 17,
    "name": "ElevenLabs",
    "url": "https://elevenlabs.io",
    "category": "Audio & podcasts",
    "notes": "Natural text-to-speech (including Greek), dubbing, transcription · Free plan + paid"
  },
  {
    "id": "ai-content-creation-18",
    "sheetId": "ai-content-creation",
    "order": 18,
    "name": "Suno",
    "url": "https://suno.com",
    "category": "Audio & podcasts",
    "notes": "Songs and music from a prompt · Free plan (non-commercial) + paid"
  },
  {
    "id": "ai-content-creation-19",
    "sheetId": "ai-content-creation",
    "order": 19,
    "name": "Adobe Podcast",
    "url": "https://podcast.adobe.com",
    "category": "Audio & podcasts",
    "notes": "Speech enhancement (removes noise and echo) · Free plan + paid"
  },
  {
    "id": "ai-content-creation-20",
    "sheetId": "ai-content-creation",
    "order": 20,
    "name": "HeyGen",
    "url": "https://www.heygen.com",
    "category": "Video & animation",
    "notes": "Video with AI avatars and video translation with lip-sync · Free plan + paid"
  },
  {
    "id": "ai-content-creation-21",
    "sheetId": "ai-content-creation",
    "order": 21,
    "name": "Synthesia",
    "url": "https://www.synthesia.io",
    "category": "Video & animation",
    "notes": "Training videos with AI presenters · Free trial + paid"
  },
  {
    "id": "ai-content-creation-22",
    "sheetId": "ai-content-creation",
    "order": 22,
    "name": "Runway",
    "url": "https://runwayml.com",
    "category": "Video & animation",
    "notes": "Video generation and editing · Free credits + paid"
  },
  {
    "id": "ai-content-creation-23",
    "sheetId": "ai-content-creation",
    "order": 23,
    "name": "Descript",
    "url": "https://www.descript.com",
    "category": "Video & animation",
    "notes": "Edit video and podcasts by editing the transcript · Free plan + paid"
  },
  {
    "id": "ai-content-creation-24",
    "sheetId": "ai-content-creation",
    "order": 24,
    "name": "MagicSchool",
    "url": "https://www.magicschool.ai",
    "category": "Quizzes & assessment",
    "notes": "AI tools for teachers: quizzes, rubrics, lesson plans, differentiated texts · Free plan + paid"
  },
  {
    "id": "ai-content-creation-25",
    "sheetId": "ai-content-creation",
    "order": 25,
    "name": "Curipod",
    "url": "https://curipod.com",
    "category": "Interactive content (e.g. H5P)",
    "notes": "Interactive lessons with polls and activities generated by AI · Free plan + paid"
  },
  {
    "id": "ai-content-creation-26",
    "sheetId": "ai-content-creation",
    "order": 26,
    "name": "Diffit",
    "url": "https://web.diffit.me",
    "category": "Text & writing",
    "notes": "Leveled reading texts and activities from any topic or source · Free plan + paid"
  },
  {
    "id": "ai-content-creation-27",
    "sheetId": "ai-content-creation",
    "order": 27,
    "name": "Brisk Teaching",
    "url": "https://www.briskteaching.com",
    "category": "AI tools",
    "notes": "Chrome extension: quizzes, feedback and leveled texts inside Google Docs/Slides · Free plan + paid"
  },
  {
    "id": "ai-content-creation-28",
    "sheetId": "ai-content-creation",
    "order": 28,
    "name": "Ollama",
    "url": "https://ollama.com",
    "category": "AI tools",
    "notes": "Run open language models locally on your own computer (privacy) · Open source MIT"
  },
  {
    "id": "oer-repositories-1",
    "sheetId": "oer-repositories",
    "order": 1,
    "name": "Photodentro LOR (Φωτόδεντρο)",
    "url": "https://photodentro.edu.gr/lor/",
    "category": "OER repositories",
    "notes": "Greek national repository of learning objects for primary and secondary education (simulations, experiments, exercises, games)"
  },
  {
    "id": "oer-repositories-2",
    "sheetId": "oer-repositories",
    "order": 2,
    "name": "Photodentro Video",
    "url": "https://photodentro.edu.gr/video",
    "category": "OER repositories",
    "notes": "Greek national repository of educational videos"
  },
  {
    "id": "oer-repositories-3",
    "sheetId": "oer-repositories",
    "order": 3,
    "name": "Photodentro UGC",
    "url": "https://photodentro.edu.gr/ugc",
    "category": "OER repositories",
    "notes": "Greek repository of teacher-created material"
  },
  {
    "id": "oer-repositories-4",
    "sheetId": "oer-repositories",
    "order": 4,
    "name": "Interactive school books (ebooks.edu.gr)",
    "url": "https://ebooks.edu.gr",
    "category": "OER repositories",
    "notes": "Greek school textbooks in digital form, enriched with learning objects"
  },
  {
    "id": "oer-repositories-5",
    "sheetId": "oer-repositories",
    "order": 5,
    "name": "Aesop (Αίσωπος)",
    "url": "https://aesop.iep.edu.gr",
    "category": "OER repositories",
    "notes": "IEP platform with digital teaching scenarios for all subjects and levels"
  },
  {
    "id": "oer-repositories-6",
    "sheetId": "oer-repositories",
    "order": 6,
    "name": "Kallipos (Κάλλιπος)",
    "url": "https://www.kallipos.gr",
    "category": "OER repositories",
    "notes": "Greek open academic textbooks (CC licenses)"
  },
  {
    "id": "oer-repositories-7",
    "sheetId": "oer-repositories",
    "order": 7,
    "name": "Open Courses (opencourses.gr)",
    "url": "https://opencourses.gr",
    "category": "OER repositories",
    "notes": "Open courses from Greek universities"
  },
  {
    "id": "oer-repositories-8",
    "sheetId": "oer-repositories",
    "order": 8,
    "name": "OER Commons",
    "url": "https://www.oercommons.org",
    "category": "OER repositories",
    "notes": "Large international OER library with search by level, subject and license"
  },
  {
    "id": "oer-repositories-9",
    "sheetId": "oer-repositories",
    "order": 9,
    "name": "MERLOT",
    "url": "https://www.merlot.org",
    "category": "OER repositories",
    "notes": "Peer-reviewed collection of online learning materials"
  },
  {
    "id": "oer-repositories-10",
    "sheetId": "oer-repositories",
    "order": 10,
    "name": "OpenStax",
    "url": "https://openstax.org",
    "category": "OER repositories",
    "notes": "Free peer-reviewed textbooks (CC BY), mainly higher education and high school"
  },
  {
    "id": "oer-repositories-11",
    "sheetId": "oer-repositories",
    "order": 11,
    "name": "LibreTexts",
    "url": "https://libretexts.org",
    "category": "OER repositories",
    "notes": "Open textbooks in many subjects, editable and remixable"
  },
  {
    "id": "oer-repositories-12",
    "sheetId": "oer-repositories",
    "order": 12,
    "name": "Open Textbook Library",
    "url": "https://open.umn.edu/opentextbooks",
    "category": "OER repositories",
    "notes": "Catalog of open textbooks with faculty reviews"
  },
  {
    "id": "oer-repositories-13",
    "sheetId": "oer-repositories",
    "order": 13,
    "name": "OpenLearn",
    "url": "https://www.open.edu/openlearn/",
    "category": "OER repositories",
    "notes": "Free courses from The Open University (UK), many under CC licenses"
  },
  {
    "id": "oer-repositories-14",
    "sheetId": "oer-repositories",
    "order": 14,
    "name": "MIT OpenCourseWare",
    "url": "https://ocw.mit.edu",
    "category": "OER repositories",
    "notes": "Material from MIT courses (CC BY-NC-SA)"
  },
  {
    "id": "oer-repositories-15",
    "sheetId": "oer-repositories",
    "order": 15,
    "name": "Pressbooks Directory",
    "url": "https://pressbooks.directory",
    "category": "OER repositories",
    "notes": "Search across thousands of open books made with Pressbooks"
  },
  {
    "id": "oer-repositories-16",
    "sheetId": "oer-repositories",
    "order": 16,
    "name": "OAPEN Library",
    "url": "https://library.oapen.org",
    "category": "OER repositories",
    "notes": "Open access academic books"
  },
  {
    "id": "oer-repositories-17",
    "sheetId": "oer-repositories",
    "order": 17,
    "name": "DOAB",
    "url": "https://www.doabooks.org",
    "category": "OER repositories",
    "notes": "Directory of Open Access Books"
  },
  {
    "id": "oer-repositories-18",
    "sheetId": "oer-repositories",
    "order": 18,
    "name": "Wikibooks",
    "url": "https://www.wikibooks.org",
    "category": "OER repositories",
    "notes": "Collaborative open textbooks (CC BY-SA)"
  },
  {
    "id": "oer-repositories-19",
    "sheetId": "oer-repositories",
    "order": 19,
    "name": "Project Gutenberg",
    "url": "https://www.gutenberg.org",
    "category": "OER repositories",
    "notes": "Public domain ebooks, including Greek texts"
  },
  {
    "id": "oer-repositories-20",
    "sheetId": "oer-repositories",
    "order": 20,
    "name": "Scientix",
    "url": "https://www.scientix.eu",
    "category": "OER repositories",
    "notes": "European STEM education resources and projects"
  },
  {
    "id": "oer-repositories-21",
    "sheetId": "oer-repositories",
    "order": 21,
    "name": "European School Education Platform",
    "url": "https://school-education.ec.europa.eu",
    "category": "OER repositories",
    "notes": "EU platform with teaching materials, courses and eTwinning"
  },
  {
    "id": "oer-repositories-22",
    "sheetId": "oer-repositories",
    "order": 22,
    "name": "MoodleNet",
    "url": "https://moodle.net",
    "category": "OER repositories",
    "notes": "Open resource sharing network connected to Moodle"
  },
  {
    "id": "oer-repositories-23",
    "sheetId": "oer-repositories",
    "order": 23,
    "name": "Khan Academy",
    "url": "https://www.khanacademy.org",
    "category": "OER repositories",
    "notes": "Free lessons and exercises; content licensed CC BY-NC-SA"
  },
  {
    "id": "oer-repositories-24",
    "sheetId": "oer-repositories",
    "order": 24,
    "name": "CK-12",
    "url": "https://www.ck12.org",
    "category": "OER repositories",
    "notes": "Free customizable textbooks and simulations (CC BY-NC)"
  },
  {
    "id": "oer-repositories-25",
    "sheetId": "oer-repositories",
    "order": 25,
    "name": "H5P OER Hub",
    "url": "https://h5p.com/oer-hub",
    "category": "OER repositories",
    "notes": "Shared H5P activities that can be reused and adapted"
  },
  {
    "id": "free-media-1",
    "sheetId": "free-media",
    "order": 1,
    "name": "Wikimedia Commons",
    "url": "https://commons.wikimedia.org",
    "category": "Free media (images, sounds, video)",
    "notes": "Images, audio and video under CC licenses or public domain"
  },
  {
    "id": "free-media-2",
    "sheetId": "free-media",
    "order": 2,
    "name": "Openverse",
    "url": "https://openverse.org",
    "category": "Free media (images, sounds, video)",
    "notes": "Search engine for CC-licensed images and audio"
  },
  {
    "id": "free-media-3",
    "sheetId": "free-media",
    "order": 3,
    "name": "Europeana",
    "url": "https://www.europeana.eu",
    "category": "Free media (images, sounds, video)",
    "notes": "European cultural heritage: images, video, sound; license shown per item"
  },
  {
    "id": "free-media-4",
    "sheetId": "free-media",
    "order": 4,
    "name": "Internet Archive",
    "url": "https://archive.org",
    "category": "Free media (images, sounds, video)",
    "notes": "Films, audio and books, many in the public domain"
  },
  {
    "id": "free-media-5",
    "sheetId": "free-media",
    "order": 5,
    "name": "NASA Image and Video Library",
    "url": "https://images.nasa.gov",
    "category": "Free media (images, sounds, video)",
    "notes": "Space images and video, generally free for educational use"
  },
  {
    "id": "free-media-6",
    "sheetId": "free-media",
    "order": 6,
    "name": "Smithsonian Open Access",
    "url": "https://www.si.edu/openaccess",
    "category": "Free media (images, sounds, video)",
    "notes": "Millions of museum images and 3D models under CC0"
  },
  {
    "id": "free-media-7",
    "sheetId": "free-media",
    "order": 7,
    "name": "The Met Open Access",
    "url": "https://www.metmuseum.org/about-the-met/policies-and-documents/open-access",
    "category": "Free media (images, sounds, video)",
    "notes": "Artwork images under CC0"
  },
  {
    "id": "free-media-8",
    "sheetId": "free-media",
    "order": 8,
    "name": "Pixabay",
    "url": "https://pixabay.com",
    "category": "Free media (images, sounds, video)",
    "notes": "Photos, illustrations, video, music and sound effects; own Pixabay license, no attribution needed"
  },
  {
    "id": "free-media-9",
    "sheetId": "free-media",
    "order": 9,
    "name": "Pexels",
    "url": "https://www.pexels.com",
    "category": "Free media (images, sounds, video)",
    "notes": "Photos and stock video; own Pexels license, no attribution needed"
  },
  {
    "id": "free-media-10",
    "sheetId": "free-media",
    "order": 10,
    "name": "Unsplash",
    "url": "https://unsplash.com",
    "category": "Free media (images, sounds, video)",
    "notes": "High-quality photos; own Unsplash license"
  },
  {
    "id": "free-media-11",
    "sheetId": "free-media",
    "order": 11,
    "name": "Mixkit",
    "url": "https://mixkit.co",
    "category": "Free media (images, sounds, video)",
    "notes": "Stock video, music and sound effects; own Mixkit license"
  },
  {
    "id": "free-media-12",
    "sheetId": "free-media",
    "order": 12,
    "name": "Coverr",
    "url": "https://coverr.co",
    "category": "Free media (images, sounds, video)",
    "notes": "Free stock video clips"
  },
  {
    "id": "free-media-13",
    "sheetId": "free-media",
    "order": 13,
    "name": "Freesound",
    "url": "https://freesound.org",
    "category": "Free media (images, sounds, video)",
    "notes": "Sound effects and recordings under CC licenses (check each sound)"
  },
  {
    "id": "free-media-14",
    "sheetId": "free-media",
    "order": 14,
    "name": "BBC Sound Effects",
    "url": "https://sound-effects.bbcrewind.co.uk",
    "category": "Free media (images, sounds, video)",
    "notes": "33,000+ BBC sound effects; RemArc licence: personal, educational or research use only, credit the BBC"
  },
  {
    "id": "free-media-15",
    "sheetId": "free-media",
    "order": 15,
    "name": "Free Music Archive",
    "url": "https://freemusicarchive.org",
    "category": "Free media (images, sounds, video)",
    "notes": "Music, much of it under CC licenses"
  },
  {
    "id": "free-media-16",
    "sheetId": "free-media",
    "order": 16,
    "name": "ccMixter",
    "url": "https://ccmixter.org",
    "category": "Free media (images, sounds, video)",
    "notes": "CC-licensed music and remixes"
  },
  {
    "id": "free-media-17",
    "sheetId": "free-media",
    "order": 17,
    "name": "Incompetech",
    "url": "https://incompetech.com",
    "category": "Free media (images, sounds, video)",
    "notes": "Royalty-free music by Kevin MacLeod (CC BY)"
  },
  {
    "id": "free-media-18",
    "sheetId": "free-media",
    "order": 18,
    "name": "unDraw",
    "url": "https://undraw.co",
    "category": "Free media (images, sounds, video)",
    "notes": "Open-source style illustrations, color customizable, no attribution needed"
  },
  {
    "id": "free-media-19",
    "sheetId": "free-media",
    "order": 19,
    "name": "Openclipart",
    "url": "https://openclipart.org",
    "category": "Free media (images, sounds, video)",
    "notes": "Clipart released to the public domain"
  }
];
