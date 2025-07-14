import request from 'supertest';
import app from '@/app'; // Adjust import if your app entry is elsewhere

describe('Export CSV API', () => {
  it('should export a single course as CSV', async () => {
    // You may need to create a test course/offering and get its ID here
    const offeringId = 'test-offering-id'; // Replace with a real or fixture ID
    const res = await request(app)
      .get(`/api/export-csv?offeringId=${offeringId}`)
      .expect(200)
      .expect('Content-Type', /text\/csv/);
    expect(res.text).toContain('Course');
    expect(res.text.split('\n').length).toBeGreaterThan(1); // header + at least one row
  });

  it('should export all courses as CSV', async () => {
    const res = await request(app)
      .get('/api/export-csv/all')
      .expect(200)
      .expect('Content-Type', /text\/csv/);
    expect(res.text).toContain('Course');
    expect(res.text.split('\n').length).toBeGreaterThan(1); // header + at least one row
  });
}); 