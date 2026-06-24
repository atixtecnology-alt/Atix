import { SVGProps } from 'react';
import { WhatsappIcon, SecurityShieldIcon, ShareIcon, CloseIcon, SmartphoneIcon, MailIcon, MessageCircleIcon, CopyIcon, UserPlusIcon } from '../icons';
import './ShareReportModal.css';

interface ShareReportModalProps {
  isOpen: boolean;
  qrCodeUrl: string;
  onClose: () => void;
  onWhatsApp: () => void;
  onEmail: () => void;
  onMessage: () => void;
  onCopyLink: () => void;
  onInvite: () => void;
}

export function ShareReportModal({
  isOpen,
  qrCodeUrl,
  onClose,
  onWhatsApp,
  onEmail,
  onMessage,
  onCopyLink,
  onInvite,
}: ShareReportModalProps) {
  if (!isOpen) return null;

  return (
    <div className="share-modal-backdrop" onClick={onClose}>
      <div className="share-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="share-modal-header">
          <div className="share-modal-header-left">
            <div className="share-modal-icon-wrapper">
              <ShareIcon className="share-modal-icon" width={20} height={20} />
            </div>
            <div className="share-modal-header-text">
              <h2 className="share-modal-title">Share Report</h2>
              <p className="share-modal-subtitle">Instantly share your report with others</p>
            </div>
          </div>
          <button type="button" className="share-modal-close" onClick={onClose} aria-label="Close">
            <CloseIcon width={20} height={20} />
          </button>
        </div>

        {/* QR Code section with label */}
        <div className="share-modal-qr-section">
          <div className="share-modal-qr-label">
            <div className="share-modal-phone-icon-wrapper">
              <SmartphoneIcon className="share-modal-phone-icon" width={20} height={20} />
            </div>
            <div className="share-modal-qr-label-text">
              <p className="share-modal-qr-title">Scan this QR code to open the report</p>
              <p className="share-modal-qr-desc">on another device, or choose one of the sharing options below.</p>
            </div>
          </div>

          {/* QR Code */}
          <div className="share-modal-qr-container">
            <img src={qrCodeUrl} alt="Report share QR code" className="share-modal-qr" />
          </div>
        </div>

        {/* Share buttons */}
        <div className="share-modal-buttons">
          <button type="button" className="share-modal-button share-modal-button--whatsapp" onClick={onWhatsApp} title="Share via WhatsApp">
            <WhatsappIcon className="share-button-icon" />
            <span className="share-button-label">WhatsApp</span>
          </button>
          <button type="button" className="share-modal-button share-modal-button--email" onClick={onEmail} title="Share via Email">
            <MailIcon className="share-button-icon" width={28} height={28} />
            <span className="share-button-label">Email</span>
          </button>
          <button type="button" className="share-modal-button share-modal-button--message" onClick={onMessage} title="Share via Message">
            <MessageCircleIcon className="share-button-icon" width={28} height={28} />
            <span className="share-button-label">Message</span>
          </button>
          <button type="button" className="share-modal-button share-modal-button--copy" onClick={onCopyLink} title="Copy link">
            <CopyIcon className="share-button-icon" width={28} height={28} />
            <span className="share-button-label">Copy Link</span>
          </button>
          <button type="button" className="share-modal-button share-modal-button--invite" onClick={onInvite} title="Invite">
            <UserPlusIcon className="share-button-icon" width={28} height={28} />
            <span className="share-button-label">Invite</span>
          </button>
        </div>

        {/* Security message */}
        <div className="share-modal-security">
          <SecurityShieldIcon className="security-icon" />
          <p className="share-modal-security-text">Your report is securely shared. Anyone with the link or QR code can view it.</p>
        </div>
      </div>
    </div>
  );
}
