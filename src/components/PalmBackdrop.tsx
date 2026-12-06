import React from 'react';

/**
 * Ambient swaying coconut palm silhouettes in translucent black alpha composition.
 * Fixed behind page transitions so tab slides never disturb the tropical backdrop.
 */
export const PalmBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
    >
      {/* Left Tall Coconut Palm */}
      <svg
        viewBox="0 0 420 640"
        className="absolute -bottom-8 -left-16 w-[320px] sm:w-[400px] lg:w-[460px] h-auto text-black/[0.24] palm-sway-slow"
        fill="currentColor"
      >
        {/* Curved Trunk */}
        <path d="M98 640 C104 510, 128 380, 178 250 C196 205, 212 175, 224 152 L240 158 C228 188, 214 218, 198 262 C154 384, 134 512, 132 640 Z" />
        {/* Coconuts */}
        <circle cx="222" cy="166" r="11" />
        <circle cx="238" cy="171" r="10" />
        <circle cx="230" cy="158" r="9" />
        {/* Frond 1 - Top Left */}
        <path d="M230 152 C175 112, 100 108, 28 142 C88 128, 152 135, 215 162 C160 144, 112 146, 56 170 C114 156, 170 154, 225 164 Z" />
        {/* Frond 2 - Upper Left Arc */}
        <path d="M228 150 C188 86, 128 54, 58 64 C118 76, 170 104, 216 154 C172 108, 126 88, 76 92 C132 104, 182 126, 224 158 Z" />
        {/* Frond 3 - Top Crown */}
        <path d="M232 148 C226 82, 248 34, 294 12 C264 50, 250 96, 240 148 C258 98, 284 62, 326 42 C288 76, 260 112, 242 154 Z" />
        {/* Frond 4 - Upper Right */}
        <path d="M236 152 C292 104, 358 94, 414 122 C358 114, 304 126, 244 158 C302 132, 352 134, 398 156 C348 144, 294 146, 240 162 Z" />
        {/* Frond 5 - Drooping Right */}
        <path d="M238 158 C296 156, 354 188, 396 246 C346 206, 296 182, 240 168 C292 192, 336 226, 366 276 C324 230, 280 198, 236 170 Z" />
        {/* Frond 6 - Drooping Lower Left */}
        <path d="M222 162 C168 176, 118 218, 86 280 C124 232, 168 196, 222 172 C176 206, 144 248, 126 302 C154 252, 186 210, 226 174 Z" />
      </svg>

      {/* Left Secondary Shorter Palm */}
      <svg
        viewBox="0 0 320 420"
        className="hidden md:block absolute -bottom-10 left-20 w-[230px] lg:w-[270px] h-auto text-black/[0.16] palm-sway-alt"
        fill="currentColor"
      >
        <path d="M180 420 C166 330, 142 250, 102 168 L116 162 C158 246, 184 328, 202 420 Z" />
        <circle cx="106" cy="172" r="8" />
        <circle cx="118" cy="168" r="8" />
        <path d="M108 164 C66 132, 26 132, 2 158 C40 148, 74 152, 104 170 Z" />
        <path d="M110 160 C88 108, 54 84, 18 88 C58 100, 86 126, 106 164 Z" />
        <path d="M114 160 C138 108, 184 94, 234 114 C186 112, 146 130, 118 166 Z" />
        <path d="M116 166 C168 158, 218 184, 252 230 C206 196, 164 178, 116 172 Z" />
        <path d="M104 170 C64 186, 32 222, 16 270 C42 228, 72 196, 108 176 Z" />
      </svg>

      {/* Right Tall Coconut Palm */}
      <svg
        viewBox="0 0 460 660"
        className="absolute -bottom-8 -right-16 w-[340px] sm:w-[420px] lg:w-[500px] h-auto text-black/[0.24] palm-sway-right"
        fill="currentColor"
      >
        {/* Curved Trunk leaning gently inward */}
        <path d="M352 660 C346 518, 318 380, 264 242 C246 198, 228 168, 216 146 L200 152 C214 182, 230 214, 246 256 C294 384, 316 520, 318 660 Z" />
        {/* Coconuts */}
        <circle cx="204" cy="160" r="11" />
        <circle cx="218" cy="166" r="10" />
        <circle cx="212" cy="152" r="9" />
        {/* Frond 1 - Left Reach */}
        <path d="M206 146 C148 106, 82 104, 20 138 C76 124, 138 132, 198 156 C142 140, 92 146, 42 172 C98 156, 152 152, 204 158 Z" />
        {/* Frond 2 - High Left */}
        <path d="M208 144 C178 78, 132 42, 74 44 C128 60, 170 96, 202 148 C164 100, 124 78, 82 82 C134 94, 176 118, 204 152 Z" />
        {/* Frond 3 - Top Crown */}
        <path d="M214 142 C224 78, 256 32, 306 14 C272 48, 246 92, 224 144 C252 96, 286 64, 332 48 C288 80, 254 112, 224 150 Z" />
        {/* Frond 4 - Right Sweeping */}
        <path d="M218 148 C280 108, 352 104, 422 134 C362 122, 298 132, 226 156 C294 138, 352 144, 404 170 C346 154, 288 152, 222 160 Z" />
        {/* Frond 5 - Drooping Right */}
        <path d="M220 156 C284 166, 344 204, 384 266 C334 220, 282 190, 222 166 C276 198, 322 238, 350 294 C306 242, 264 202, 218 168 Z" />
        {/* Frond 6 - Drooping Lower Left */}
        <path d="M202 156 C152 176, 108 220, 82 286 C116 234, 156 194, 206 166 C164 202, 134 246, 118 302 C144 250, 174 206, 208 168 Z" />
      </svg>
    </div>
  );
};
