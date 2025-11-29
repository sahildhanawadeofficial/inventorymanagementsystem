import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * Custom hook for infinite scroll functionality
 * @param {Function} fetchFunction - Async function to fetch data, receives (page, limit) params
 * @param {number} limit - Items per page (default: 20)
 * @param {Array} dependencies - Additional dependencies to trigger reset (e.g., filters, companyId)
 * @returns {Object} - { data, loading, hasMore, error, lastElementRef, reset }
 */
export function useInfiniteScroll(fetchFunction, limit = 20, dependencies = []) {
    const [data, setData] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [error, setError] = useState(null);

    const observer = useRef();
    const isInitialMount = useRef(true);

    // Reset function to clear data and restart from page 1
    const reset = useCallback(() => {
        setData([]);
        setPage(1);
        setHasMore(true);
        setError(null);
    }, []);

    // Load data function
    const loadData = useCallback(async (pageNum) => {
        if (loading) return;

        setLoading(true);
        setError(null);

        try {
            const result = await fetchFunction(pageNum, limit);

            if (result.success) {
                const newData = result.data || [];

                // If it's page 1, replace data; otherwise append
                if (pageNum === 1) {
                    setData(newData);
                } else {
                    setData(prev => [...prev, ...newData]);
                }

                // Check if there's more data
                setHasMore(newData.length === limit);
            } else {
                setError(result.error || 'Failed to load data');
                setHasMore(false);
            }
        } catch (err) {
            console.error('Error loading data:', err);
            setError(err.message || 'An error occurred');
            setHasMore(false);
        } finally {
            setLoading(false);
        }
    }, [fetchFunction, limit, loading]);

    // Reset and reload when dependencies change
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        reset();
    }, dependencies);

    // Load data when page changes
    useEffect(() => {
        loadData(page);
    }, [page]);

    // Intersection Observer callback
    const lastElementRef = useCallback(node => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore && !loading) {
                setPage(prevPage => prevPage + 1);
            }
        });

        if (node) observer.current.observe(node);
    }, [loading, hasMore]);

    return {
        data,
        loading,
        hasMore,
        error,
        lastElementRef,
        reset
    };
}
