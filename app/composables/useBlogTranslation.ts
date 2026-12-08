export const useBlogTranslation = () => {
  const route = useRoute()
  const ukrainianOnlyPath = useState<string | null>('ukrainian-only-blog-path', () => null)
  const isUkrainianOnly = computed(() => route.path.replace(/\/+$/, '') === ukrainianOnlyPath.value)

  return { ukrainianOnlyPath, isUkrainianOnly }
}
