import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import Walker from '..';
import styles from '../styles/index.module.scss';

const setScrollState = (scrollHeight: number, innerHeight: number, scrollY: number) => {
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: scrollHeight, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: innerHeight, configurable: true });
  Object.defineProperty(window, 'scrollY', { value: scrollY, configurable: true, writable: true });
};

describe('Walker', () => {
  beforeEach(() => {
    setScrollState(0, 768, 0);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should render the walker', () => {
    render(<Walker />);
    expect(screen.getByTestId('js-walker-test-id')).toBeInTheDocument();
  });

  it('should hide the walker when the page is not scrollable', () => {
    render(<Walker />);
    const walker = screen.getByTestId('js-walker-test-id');
    expect(walker.style.opacity).toBe('0');
  });

  it('should move and show the walker on scroll', () => {
    setScrollState(2000, 1000, 500);
    render(<Walker />);
    fireEvent.scroll(window);
    const walker = screen.getByTestId('js-walker-test-id');
    expect(walker.style.getPropertyValue('--move')).toBe('50%');
    expect(walker.style.opacity).toBe('1');
  });

  it('should hide the walker at the end of the page', () => {
    setScrollState(2000, 1000, 1000);
    render(<Walker />);
    fireEvent.scroll(window);
    const walker = screen.getByTestId('js-walker-test-id');
    expect(walker.style.opacity).toBe('0');
  });

  it('should run the walk cycle only while scrolling', () => {
    vi.useFakeTimers();
    setScrollState(2000, 1000, 500);
    render(<Walker />);
    const walker = screen.getByTestId('js-walker-test-id');
    expect(walker.style.animationPlayState).toBe('');
    fireEvent.scroll(window);
    expect(walker.style.animationPlayState).toBe('running');
    vi.advanceTimersByTime(250);
    expect(walker.style.animationPlayState).toBe('paused');
  });

  it('should show the returning sprite when scrolling up', () => {
    setScrollState(2000, 1000, 800);
    render(<Walker />);
    setScrollState(2000, 1000, 300);
    fireEvent.scroll(window);
    const walker = screen.getByTestId('js-walker-test-id');
    expect(walker.classList.contains(styles.returning)).toBe(true);
  });

  it('should switch back to the normal sprite when scrolling down after scrolling up', () => {
    setScrollState(2000, 1000, 800);
    render(<Walker />);
    setScrollState(2000, 1000, 300);
    fireEvent.scroll(window);
    setScrollState(2000, 1000, 900);
    fireEvent.scroll(window);
    const walker = screen.getByTestId('js-walker-test-id');
    expect(walker.classList.contains(styles.returning)).toBe(false);
  });

  it('should expose the scroll percent as an accessible progress value', () => {
    setScrollState(2000, 1000, 500);
    render(<Walker />);
    fireEvent.scroll(window);
    const bar = screen.getByTestId('js-progressbar-test-id');
    expect(bar).toHaveAttribute('role', 'progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '50');
  });

  it('should remove listeners and clear the idle timer on unmount', () => {
    vi.useFakeTimers();
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    setScrollState(2000, 1000, 500);
    const { unmount } = render(<Walker />);
    fireEvent.scroll(window);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});
