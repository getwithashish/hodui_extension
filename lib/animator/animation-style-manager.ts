export class AnimationStyleManager {
  private readonly STYLE_ID = "hodui-animation-styles";

  injectStyles() {
    if (document.getElementById(this.STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = this.STYLE_ID;
    style.textContent = this.generateAllStyles();
    document.head.appendChild(style);
  }

  private generateAllStyles(): string {
    return [
      this.getTransitionClasses(),
      this.getExitAnimationClasses(),
      this.getEntranceAnimationClasses()
    ].join('\n');
  }

  private getTransitionClasses(): string {
    return `
      .hodui-animate-fast {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transform-origin: center;
      }
      
      .hodui-animate-normal {
        transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        transform-origin: center;
      }
      
      .hodui-animate-slow {
        transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        transform-origin: center;
      }
      
      .hodui-animate-very-slow {
        transition: all 1.2s cubic-bezier(0.4, 0, 0.2, 1);
        transform-origin: center;
      }
    `;
  }

  private getExitAnimationClasses(): string {
    return `
      .hodui-fade-out {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      
      .hodui-slide-left {
        transform: translateX(-100%) !important;
        opacity: 0 !important;
      }
      
      .hodui-slide-right {
        transform: translateX(100%) !important;
        opacity: 0 !important;
      }
      
      .hodui-slide-up {
        transform: translateY(-100%) !important;
        opacity: 0 !important;
      }
      
      .hodui-slide-down {
        transform: translateY(100%) !important;
        opacity: 0 !important;
      }
      
      .hodui-scale-out {
        transform: scale(0) !important;
        opacity: 0 !important;
      }
      
      .hodui-rotate-out {
        transform: rotate(180deg) scale(0) !important;
        opacity: 0 !important;
      }
    `;
  }

  private getEntranceAnimationClasses(): string {
    return `
      .hodui-fade-in {
        opacity: 1 !important;
        pointer-events: auto !important;
      }
      
      .hodui-slide-in-from-left {
        transform: translateX(0) !important;
        opacity: 1 !important;
      }
      
      .hodui-slide-in-from-right {
        transform: translateX(0) !important;
        opacity: 1 !important;
      }
      
      .hodui-slide-in-from-up {
        transform: translateY(0) !important;
        opacity: 1 !important;
      }
      
      .hodui-slide-in-from-down {
        transform: translateY(0) !important;
        opacity: 1 !important;
      }
      
      .hodui-scale-in {
        transform: scale(1) !important;
        opacity: 1 !important;
      }
      
      .hodui-rotate-in {
        transform: rotate(0deg) scale(1) !important;
        opacity: 1 !important;
      }
    `;
  }
}