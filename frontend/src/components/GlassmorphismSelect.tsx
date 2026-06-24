import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, X, Check, Search, AlertCircle } from 'lucide-react';
import './GlassmorphismSelect.css';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface GlassmorphismSelectProps {
  options: SelectOption[];
  value?: string | number | (string | number)[];
  onChange?: (value: string | number | (string | number)[]) => void;
  placeholder?: string;
  label?: string;
  isMulti?: boolean;
  isSearchable?: boolean;
  isClearable?: boolean;
  isDisabled?: boolean;
  isError?: boolean;
  errorMessage?: string;
  searchPlaceholder?: string;
  maxMenuHeight?: number;
  maxDisplayItems?: number;
  isDarkMode?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onBlur?: () => void;
  onFocus?: () => void;
  formatOptionLabel?: (option: SelectOption) => React.ReactNode;
  noOptionsMessage?: () => React.ReactNode;
  isVirtualized?: boolean;
  itemHeight?: number;
}

const ITEM_HEIGHT = 48;
const VISIBLE_ITEMS = 8;

// Virtual scroll window component for large lists
const VirtualScrollWindow: React.FC<{
  items: SelectOption[];
  itemHeight: number;
  maxHeight: number;
  selectedValues: (string | number)[];
  onSelect: (value: string | number) => void;
  formatOptionLabel?: (option: SelectOption) => React.ReactNode;
  searchTerm: string;
}> = ({ items, itemHeight, maxHeight, selectedValues, onSelect, formatOptionLabel, searchTerm }) => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const visibleCount = Math.ceil(maxHeight / itemHeight);
  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = Math.min(startIndex + visibleCount + 1, items.length);
  const visibleItems = items.slice(startIndex, endIndex);
  const offsetY = startIndex * itemHeight;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop((e.target as HTMLDivElement).scrollTop);
  };

  return (
    <div
      ref={containerRef}
      className="glass-select__virtual-scroll"
      style={{ maxHeight: `${maxHeight}px` }}
      onScroll={handleScroll}
    >
      <div style={{ height: `${items.length * itemHeight}px`, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }} className="glass-select__virtual-items">
          {visibleItems.map((item) => (
            <div
              key={`${item.value}`}
              className={`glass-select__option ${
                selectedValues.includes(item.value) ? 'selected' : ''
              } ${item.disabled ? 'disabled' : ''}`}
              onClick={() => !item.disabled && onSelect(item.value)}
              role="option"
              aria-selected={selectedValues.includes(item.value)}
              aria-disabled={item.disabled}
            >
              <span className="glass-select__option-label">
                {formatOptionLabel ? formatOptionLabel(item) : item.label}
              </span>
              {selectedValues.includes(item.value) && (
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: -45 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="glass-select__checkmark"
                >
                  <Check size={18} />
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Standard scrolling list (non-virtualized)
const StandardScrollList: React.FC<{
  items: SelectOption[];
  selectedValues: (string | number)[];
  onSelect: (value: string | number) => void;
  formatOptionLabel?: (option: SelectOption) => React.ReactNode;
  maxHeight: number;
}> = ({ items, selectedValues, onSelect, formatOptionLabel, maxHeight }) => {
  return (
    <div className="glass-select__list" style={{ maxHeight: `${maxHeight}px` }}>
      {items.map((item) => (
        <div
          key={`${item.value}`}
          className={`glass-select__option ${
            selectedValues.includes(item.value) ? 'selected' : ''
          } ${item.disabled ? 'disabled' : ''}`}
          onClick={() => !item.disabled && onSelect(item.value)}
          role="option"
          aria-selected={selectedValues.includes(item.value)}
          aria-disabled={item.disabled}
        >
          <span className="glass-select__option-label">
            {formatOptionLabel ? formatOptionLabel(item) : item.label}
          </span>
          {selectedValues.includes(item.value) && (
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: -45 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="glass-select__checkmark"
            >
              <Check size={18} />
            </motion.div>
          )}
        </div>
      ))}
    </div>
  );
};

export const GlassmorphismSelect = React.forwardRef<
  HTMLDivElement,
  GlassmorphismSelectProps
>(
  (
    {
      options,
      value,
      onChange,
      placeholder = 'Select an option...',
      label,
      isMulti = false,
      isSearchable = true,
      isClearable = true,
      isDisabled = false,
      isError = false,
      errorMessage,
      searchPlaceholder = 'Search...',
      maxMenuHeight = VISIBLE_ITEMS * ITEM_HEIGHT,
      isDarkMode = false,
      size = 'lg',
      className,
      onBlur,
      onFocus,
      formatOptionLabel,
      noOptionsMessage,
      isVirtualized = false,
      itemHeight = ITEM_HEIGHT,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [menuStyles, setMenuStyles] = useState<React.CSSProperties | null>(null);
    const portalElRef = useRef<HTMLDivElement | null>(null);

    const normalizedValue = useMemo(() => {
      if (value === undefined || value === null) return isMulti ? [] : null;
      return isMulti ? (Array.isArray(value) ? value : [value]) : value;
    }, [value, isMulti]);

    const selectedOptions = useMemo(() => {
      if (isMulti && Array.isArray(normalizedValue)) {
        return options.filter((opt) => normalizedValue.includes(opt.value));
      } else if (!isMulti && normalizedValue !== null && normalizedValue !== undefined) {
        return options.filter((opt) => opt.value === normalizedValue);
      }
      return [];
    }, [normalizedValue, options, isMulti]);

    const filteredOptions = useMemo(() => {
      if (!searchTerm) return options;
      const lowerSearchTerm = searchTerm.toLowerCase();
      return options.filter((opt) =>
        opt.label.toLowerCase().includes(lowerSearchTerm)
      );
    }, [options, searchTerm]);

    const handleSelect = useCallback(
      (selectedValue: string | number) => {
        if (isMulti && Array.isArray(normalizedValue)) {
          const newValue = normalizedValue.includes(selectedValue)
            ? normalizedValue.filter((v) => v !== selectedValue)
            : [...normalizedValue, selectedValue];
          onChange?.(newValue);
        } else {
          if (normalizedValue === selectedValue && isClearable) {
            onChange?.(isMulti ? [] : null);
            setIsOpen(false);
          } else {
            onChange?.(selectedValue);
            if (!isMulti) {
              setIsOpen(false);
            }
          }
          setSearchTerm('');
        }
      },
      [normalizedValue, isMulti, onChange, isClearable]
    );

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.(isMulti ? [] : null);
      setSearchTerm('');
    };

    const handleContainerClick = () => {
      if (!isDisabled) {
        setIsOpen(!isOpen);
        setIsFocused(!isFocused);
        if (!isOpen) {
          onFocus?.();
        }
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (isDisabled) return;

      switch (e.key) {
        case 'Enter':
          e.preventDefault();
          setIsOpen(!isOpen);
          setIsFocused(!isFocused);
          break;
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          setIsFocused(false);
          onBlur?.();
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (!isOpen) {
            setIsOpen(true);
            setIsFocused(true);
            onFocus?.();
          }
          break;
        case ' ':
          if (!isSearchable) {
            e.preventDefault();
            setIsOpen(!isOpen);
            setIsFocused(!isFocused);
          }
          break;
      }
    };

    // Focus search input when menu opens
    useEffect(() => {
      if (isOpen && isSearchable && searchInputRef.current) {
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
    }, [isOpen, isSearchable]);

    // Handle outside clicks
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(event.target as Node) &&
          !(portalElRef.current && portalElRef.current.contains(event.target as Node))
        ) {
          setIsOpen(false);
          setIsFocused(false);
          onBlur?.();
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
        };
      }
    }, [isOpen, onBlur]);

    // create portal element for floating menu
    useEffect(() => {
      const el = document.createElement('div');
      el.className = 'glass-select-portal-root';
      portalElRef.current = el;
      document.body.appendChild(el);
      return () => {
        if (portalElRef.current && portalElRef.current.parentNode) {
          portalElRef.current.parentNode.removeChild(portalElRef.current);
        }
        portalElRef.current = null;
      };
    }, []);

    // position menu when opened or on resize/scroll
    useEffect(() => {
      const computePosition = () => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        const gap = 8;
        const menuWidth = Math.max(rect.width, 320);
        const maxHeight = Math.min(maxMenuHeight, viewportHeight - gap * 2);

        const availableBelow = viewportHeight - rect.bottom - gap;
        const availableAbove = rect.top - gap;
        const useBelow = availableBelow >= availableAbove || availableBelow > 100;

        let menuHeight = Math.min(maxHeight, Math.max(96, useBelow ? Math.max(availableBelow, 120) : Math.max(availableAbove, 120)));
        if (menuHeight > maxHeight) menuHeight = maxHeight;

        let top: number;
        if (useBelow) {
          top = rect.bottom + gap;
        } else {
          top = rect.top - menuHeight - gap;
        }

        if (top < gap) {
          top = gap;
        }
        const maxTop = viewportHeight - menuHeight - gap;
        if (top > maxTop) {
          top = maxTop;
        }

        let left = rect.left + rect.width / 2 - menuWidth / 2;
        const viewportPadding = 16;
        const minLeft = viewportPadding;
        const maxLeft = viewportWidth - menuWidth - viewportPadding;
        left = Math.max(minLeft, Math.min(left, maxLeft));

        setMenuStyles({
          position: 'fixed',
          top: `${top}px`,
          left: `${left}px`,
          width: `${menuWidth}px`,
          maxHeight: `${menuHeight}px`,
          zIndex: 99999,
        });
      };

      if (isOpen) {
        computePosition();
        window.addEventListener('resize', computePosition);
        window.addEventListener('scroll', computePosition, true);
        return () => {
          window.removeEventListener('resize', computePosition);
          window.removeEventListener('scroll', computePosition, true);
        };
      }
    }, [isOpen, maxMenuHeight]);

    const sizeClass = `glass-select--${size}`;
    const modeClass = isDarkMode ? 'glass-select--dark' : 'glass-select--light';
    const stateClass = `${isFocused ? 'focused' : ''} ${isError ? 'error' : ''} ${
      isDisabled ? 'disabled' : ''
    }`.trim();

    // ensure we always keep an internal ref for positioning, while also
    // forwarding the ref passed by parent (if any)
    const handleRef = (node: HTMLDivElement | null) => {
      containerRef.current = node;
      if (!ref) return;
      if (typeof ref === 'function') {
        try {
          ref(node);
        } catch (e) {
          // ignore
        }
      } else {
        // ref is a MutableRefObject
        try {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        } catch (e) {
          // ignore
        }
      }
    };

    return (
      <div
        ref={handleRef}
        className={`glass-select ${sizeClass} ${modeClass} ${stateClass} ${className || ''}`}
      >
        {label && <label className="glass-select__label">{label}</label>}
        <div className="glass-select__wrapper">
          <div
            className="glass-select__container"
            onClick={handleContainerClick}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            tabIndex={isDisabled ? -1 : 0}
            aria-disabled={isDisabled}
          >
            <div className="glass-select__input-wrapper">
              <div className="glass-select__value">
                {selectedOptions.length > 0 ? (
                  isMulti ? (
                    <div className="glass-select__multi-value">
                      {selectedOptions.map((opt, idx) => (
                        <motion.span
                          key={opt.value}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="glass-select__tag"
                        >
                          {opt.label}
                          <button
                            className="glass-select__tag-remove"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelect(opt.value);
                            }}
                            type="button"
                            aria-label={`Remove ${opt.label}`}
                          >
                            <X size={14} />
                          </button>
                        </motion.span>
                      ))}
                    </div>
                  ) : (
                    <span className="glass-select__single-value">
                      {selectedOptions[0].label}
                    </span>
                  )
                ) : (
                  <span className="glass-select__placeholder">{placeholder}</span>
                )}
              </div>
              <div className="glass-select__control-icons">
                {selectedOptions.length > 0 && isClearable && !isDisabled && (
                  <motion.button
                    initial={{ opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: -90 }}
                    className="glass-select__clear-btn"
                    onClick={handleClear}
                    type="button"
                    aria-label="Clear selection"
                  >
                    <X size={18} />
                  </motion.button>
                )}
                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="glass-select__chevron"
                >
                  <ChevronDown size={20} />
                </motion.div>
              </div>
            </div>
          </div>

          {/* Dropdown Menu - rendered into portal to float above dashboards */}
          {isOpen && portalElRef.current
            ? createPortal(
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className={`glass-select__menu ${modeClass}`}
                    role="listbox"
                    aria-label="Options"
                    style={menuStyles || undefined}
                  >
                    {isSearchable && (
                      <div className="glass-select__search-box">
                        <Search size={16} className="glass-select__search-icon" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          className="glass-select__search-input"
                          placeholder={searchPlaceholder}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          aria-label="Search options"
                        />
                      </div>
                    )}

                    {filteredOptions.length > 0 ? (
                      isVirtualized ? (
                        <VirtualScrollWindow
                          items={filteredOptions}
                          itemHeight={itemHeight}
                          maxHeight={menuStyles ? Number(String(menuStyles.maxHeight).replace('px','')) : maxMenuHeight}
                          selectedValues={
                            isMulti && Array.isArray(normalizedValue)
                              ? normalizedValue
                              : normalizedValue
                              ? [normalizedValue]
                              : []
                          }
                          onSelect={handleSelect}
                          formatOptionLabel={formatOptionLabel}
                          searchTerm={searchTerm}
                        />
                      ) : (
                        <StandardScrollList
                          items={filteredOptions}
                          selectedValues={
                            isMulti && Array.isArray(normalizedValue)
                              ? normalizedValue
                              : normalizedValue
                              ? [normalizedValue]
                              : []
                          }
                          onSelect={handleSelect}
                          formatOptionLabel={formatOptionLabel}
                          maxHeight={menuStyles ? Number(String(menuStyles.maxHeight).replace('px','')) : maxMenuHeight}
                        />
                      )
                    ) : (
                      <div className="glass-select__no-options">
                        {noOptionsMessage?.() || 'No options available'}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>,
                portalElRef.current
              )
            : isOpen && (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className={`glass-select__menu ${modeClass}`}
                    role="listbox"
                    aria-label="Options"
                  >
                    {isSearchable && (
                      <div className="glass-select__search-box">
                        <Search size={16} className="glass-select__search-icon" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          className="glass-select__search-input"
                          placeholder={searchPlaceholder}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          aria-label="Search options"
                        />
                      </div>
                    )}

                    {filteredOptions.length > 0 ? (
                      isVirtualized ? (
                        <VirtualScrollWindow
                          items={filteredOptions}
                          itemHeight={itemHeight}
                          maxHeight={maxMenuHeight}
                          selectedValues={
                            isMulti && Array.isArray(normalizedValue)
                              ? normalizedValue
                              : normalizedValue
                              ? [normalizedValue]
                              : []
                          }
                          onSelect={handleSelect}
                          formatOptionLabel={formatOptionLabel}
                          searchTerm={searchTerm}
                        />
                      ) : (
                        <StandardScrollList
                          items={filteredOptions}
                          selectedValues={
                            isMulti && Array.isArray(normalizedValue)
                              ? normalizedValue
                              : normalizedValue
                              ? [normalizedValue]
                              : []
                          }
                          onSelect={handleSelect}
                          formatOptionLabel={formatOptionLabel}
                          maxHeight={maxMenuHeight}
                        />
                      )
                    ) : (
                      <div className="glass-select__no-options">
                        {noOptionsMessage?.() || 'No options available'}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
        </div>

        {isError && errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="glass-select__error"
          >
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </div>
    );
  }
);

GlassmorphismSelect.displayName = 'GlassmorphismSelect';

export default GlassmorphismSelect;
