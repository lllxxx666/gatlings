import { useVbenModal, type ModalApiOptions } from "@vben/common-ui";

export function useModal(
  options: ModalApiOptions = {},
) {
  const [Modal, ModalProvider] = useVbenModal({
    fullscreenButton: false,
    closeOnClickModal: false,
    closeOnPressEscape: false,
    showCancelButton: false,
    closable: false,
    centered: true,
    overlayBlur: 5,
    ...options,
  });
  return [Modal, ModalProvider] as const;
}
