export class AnimationClassProvider {
  getAnimationClass(animationType: string): string {
    const animationMap: Record<string, string> = {
      fade: "hodui-fade-out",
      slideLeft: "hodui-slide-left",
      slideRight: "hodui-slide-right",
      slideUp: "hodui-slide-up",
      slideDown: "hodui-slide-down",
      scale: "hodui-scale-out",
      rotate: "hodui-rotate-out",
    };

    return animationMap[animationType] || "hodui-fade-out";
  }

  getAnimationClassByDuration(duration: number): string {
    if (duration <= 300) return "hodui-animate-fast";
    if (duration <= 500) return "hodui-animate-normal";
    if (duration <= 800) return "hodui-animate-slow";
    return "hodui-animate-very-slow";
  }
}
