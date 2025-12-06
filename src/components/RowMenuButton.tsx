// src/components/RowMenuButton.tsx
import React from "react";
import { FiMoreVertical, FiEdit, FiTrash2 } from "react-icons/fi";

interface RowMenuProps {
  itemId: string;
  isOpen: boolean;
  onToggle: (id: string | null) => void;
  onEditStart: () => void;
  onRemove: () => void;
}

const RowMenuButton: React.FC<RowMenuProps> = ({
  itemId,
  isOpen,
  onToggle,
  onEditStart,
  onRemove,
}) => {
  return (
    <div className="row-menu-wrapper">
      <button
        className="menu-dot-button"
        onClick={() => onToggle(isOpen ? null : itemId)}
      >
        <FiMoreVertical size={18} />
      </button>

      {isOpen && (
        <div className="row-menu-popup">
          <button onClick={onEditStart}>
            <FiEdit size={14} style={{ marginRight: "8px" }} /> Edit Holdings
          </button>
          <button onClick={onRemove} className="remove-button">
            <FiTrash2 size={14} style={{ marginRight: "8px" }} /> Remove
          </button>
        </div>
      )}
    </div>
  );
};

export default RowMenuButton;
