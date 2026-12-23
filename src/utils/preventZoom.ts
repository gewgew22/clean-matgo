/**
 * 웹어플 화면 확대/축소 방지 유틸리티
 * Ctrl + 마우스 휠, Ctrl + '+', '-', '=', '0' 키보드 줌 단축키를 차단합니다.
 */
export function registerZoomPrevention(): () => void {
  const handleWheel = (event: WheelEvent) => {
    if (event.ctrlKey) {
      event.preventDefault();
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (
      event.ctrlKey &&
      (event.key === '+' ||
        event.key === '-' ||
        event.key === '=' ||
        event.key === '0')
    ) {
      event.preventDefault();
    }
  };

  document.addEventListener('wheel', handleWheel, { passive: false });
  document.addEventListener('keydown', handleKeyDown);

  return () => {
    document.removeEventListener('wheel', handleWheel);
    document.removeEventListener('keydown', handleKeyDown);
  };
}
