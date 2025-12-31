export const getFileUrl = (filePath: string) => {
  if (!filePath) return null;

  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  return `${baseUrl}/uploads${filePath.startsWith('/') ? filePath : '/' + filePath}`;
};
