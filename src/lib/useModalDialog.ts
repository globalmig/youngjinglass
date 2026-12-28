/**
 * 화면에 있는 동안 열려 있는 <dialog>. showModal()이 포커스 가두기·Esc 닫기·닫은 뒤 포커스 돌리기를 맡습니다.
 *   const { ref, close, dialogProps } = useModalDialog(onClose);
 *   <dialog ref={ref} {...dialogProps}>…</dialog>   바깥을 누르거나 Esc를 누르면 onClose
 */
import { useLayoutEffect, useRef, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from "react";

export function useModalDialog(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const scrollbarWidth = useRef<number>(null);
  const close = () => ref.current?.close();

  // 뒤로 가기로 사라질 때도 close()를 불러야 포커스가 누른 곳으로 돌아갑니다(화면에서 빠지기 전에 실행).
  useLayoutEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    // 창 위에 창을 겹쳐 열면 스크롤은 먼저 연 창이 이미 막고 있습니다.
    const nested = root.style.overflow === "hidden";
    if (!nested) {
      // 뒤 화면 스크롤을 막고, 사라진 스크롤바 폭만큼 여백을 채워 화면이 밀리지 않게 합니다.
      // 개발 모드에서는 효과가 두 번 실행되므로 처음 잰 폭을 씁니다.
      scrollbarWidth.current ??= window.innerWidth - root.clientWidth;
      document.body.style.paddingRight = `${scrollbarWidth.current}px`;
      root.style.overflow = "hidden";
    }
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (nested) return;
      root.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, []);

  const dialogProps = {
    "data-lenis-prevent": true,
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      if (event.target === event.currentTarget) close();
    },
    // 겹쳐 연 창에서 Esc를 누르면 브라우저가 뒤의 창까지 함께 닫을 수 있어 직접 닫습니다.
    onKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => {
      if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
      event.preventDefault();
      close();
    },
    // 이미 화면에서 빠졌거나 다시 열린 경우는 무시합니다.
    onClose: ({ currentTarget }: SyntheticEvent<HTMLDialogElement>) => {
      if (currentTarget.isConnected && !currentTarget.open) onClose();
    },
  };
  return { ref, close, dialogProps };
}
