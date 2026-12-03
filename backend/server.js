const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');
const path = require('path');// Dùng để xử lý đường dẫn tệp tin (cho phần upload ảnh)

const app = express();

const jwt = require('jsonwebtoken');
const SECRET_KEY = "BePhuWibu_Secret_Key_Sieu_Bao_Mat"; // Chìa khóa bí mật để tạo thẻ (bạn có thể đổi thành gì tùy thích)

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));// Cho phép truy cập tệp tin trong thư mục uploads qua đường dẫn /uploads (Dùng cho phần upload ảnh thể loại)

// Middleware
app.use(cors());
app.use(express.json());

// API: Kiểm tra server hoạt động
app.get('/', (req, res) => {
    res.send('Chào mừng đến với API App Xem Phim!');
});

//PHẦN 1: CÁC API VỀ MOVIES (ĐỦ CRUD)

// [GET] Lấy danh sách tất cả các phim (Tự động gộp tên thể loại và tính trung bình Rating)
app.get('/api/movies', (req, res) => {  
    const sql = `
        SELECT 
            m.*, 
            GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') AS genre_names,
            COALESCE(AVG(r.score), 0) AS average_score
        FROM Movies m
        LEFT JOIN Movie_Genres mg ON m.id = mg.movie_id
        LEFT JOIN Genres g ON mg.genre_id = g.id
        LEFT JOIN Ratings r ON m.id = r.movie_id
        GROUP BY m.id
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// 2. [GET] Tìm kiếm phim theo từ khóa (PHẢI ĐẶT TRƯỚC HÀM LẤY THEO ID)
app.get('/api/movies/search', (req, res) => {
    const keyword = req.query.keyword; 
    if (!keyword) return res.status(400).json({ error: 'Vui lòng nhập từ khóa tìm kiếm' });
    
    const sql = 'SELECT * FROM Movies WHERE title LIKE ? OR description LIKE ?';
    const searchVal = `%${keyword}%`;
    
    db.query(sql, [searchVal, searchVal], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// 3. [GET] Lấy chi tiết 1 bộ phim theo ID (PHẢI ĐẶT DƯỚI CÙNG TRONG CÁC LỆNH GET MOVIES)
app.get('/api/movies/:id', (req, res) => {
    const sql = 'SELECT * FROM Movies WHERE id = ?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ error: 'Không tìm thấy phim này!' });
        res.status(200).json(results[0]);
    });
});


//Lấy danh sách phim thuộc một thể loại cụ thể (Bảng Movie_Genres)
app.get('/api/movies/genre/:genreId', (req, res) => {
    const genreId = req.params.genreId;
    const sql = `
        SELECT m.* FROM Movies m
        JOIN Movie_Genres mg ON m.id = mg.movie_id
        WHERE mg.genre_id = ?
    `;
    db.query(sql, [genreId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

//Thêm phim mới
app.post('/api/movies', (req, res) => {
    const { title, description, release_year, poster_url, video_url } = req.body;
    if (!title) return res.status(400).json({ error: 'Vui lòng nhập ít nhất tên phim (title)!' });

    const sql = 'INSERT INTO Movies (title, description, release_year, poster_url, video_url) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [title, description, release_year, poster_url, video_url], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Thêm phim mới thành công!', movieId: results.insertId });
    });
});

//Cập nhật thông tin phim theo ID
app.put('/api/movies/:id', (req, res) => {
    const { title, description, release_year, poster_url, video_url } = req.body;
    const sql = 'UPDATE Movies SET title = ?, description = ?, release_year = ?, poster_url = ?, video_url = ? WHERE id = ?';
    
    db.query(sql, [title, description, release_year, poster_url, video_url, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy phim để cập nhật!' });
        res.status(200).json({ message: 'Cập nhật phim thành công!' });
    });
});

//Xóa phim theo ID
app.delete('/api/movies/:id', (req, res) => {
    const sql = 'DELETE FROM Movies WHERE id = ?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy phim để xóa!' });
        res.status(200).json({ message: 'Xóa phim thành công!' });
    });
});


//PHẦN 2: CÁC API VỀ EPISODES - TẬP PHIM

//Lấy danh sách tất cả các tập của một bộ phim cụ thể (Để đưa lên giao diện chọn tập)
app.get('/api/movies/:movieId/episodes', (req, res) => {
    const sql = 'SELECT * FROM Episodes WHERE movie_id = ? ORDER BY episode_number ASC';
    db.query(sql, [req.params.movieId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

//Thêm một tập phim mới
app.post('/api/movies/:movieId/episodes', (req, res) => {
    const movieId = req.params.movieId;
    const { episode_number, title, video_url } = req.body;
    
    const sql = 'INSERT INTO episodes (movie_id, episode_number, title, video_url) VALUES (?, ?, ?, ?)';
    
    db.query(sql, [movieId, episode_number, title, video_url], (err, results) => {
        if (err) {
            console.error("Lỗi thêm tập phim:", err);
            return res.status(500).json({ error: 'Lỗi Database khi thêm tập phim' });
        }
        res.status(201).json({ message: 'Thêm tập phim thành công!', episodeId: results.insertId });
    });
});

// 2. SỬA THÔNG TIN TẬP PHIM (PUT)
app.put('/api/episodes/:id', (req, res) => {
    const episodeId = req.params.id;
    const { episode_number, title, video_url } = req.body;

    const sql = 'UPDATE episodes SET episode_number=?, title=?, video_url=? WHERE id=?';
    
    db.query(sql, [episode_number, title, video_url, episodeId], (err, results) => {
        if (err) {
            console.error("Lỗi cập nhật tập phim:", err);
            return res.status(500).json({ error: 'Lỗi Database khi sửa tập phim' });
        }
        res.status(200).json({ message: 'Cập nhật tập phim thành công!' });
    });
});

//Xóa tập phim theo ID
app.delete('/api/episodes/:id', (req, res) => {
    const sql = 'DELETE FROM Episodes WHERE id = ?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy tập phim để xóa!' });
        res.status(200).json({ message: 'Xóa tập phim thành công!' });
    });
});


// 2. danh sách genres (Dùng để hiển thị danh sách thể loại khi người dùng thêm/sửa phim)

//Lấy danh sách thể loại phim
app.get('/api/genres', (req, res) => {
    const sql = 'SELECT * FROM Genres';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// [POST] Thêm thể loại mới (Đã cập nhật để nhận link ảnh)
app.post('/api/genres', (req, res) => {
    const { name, image_url } = req.body;
    if (!name) return res.status(400).json({ error: 'Vui lòng nhập tên thể loại!' });

    const sql = 'INSERT INTO Genres (name, image_url) VALUES (?, ?)';
    db.query(sql, [name, image_url], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Thêm thể loại mới thành công!', genreId: results.insertId });
    });
});

// [PUT] Sửa thông tin thể loại phim (Bổ sung mới)
app.put('/api/genres/:id', (req, res) => {
    const { name, image_url } = req.body;
    const sql = 'UPDATE Genres SET name = ?, image_url = ? WHERE id = ?';
    
    db.query(sql, [name, image_url, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy thể loại!' });
        res.status(200).json({ message: 'Cập nhật thể loại thành công!' });
    });
});

// [DELETE] Xóa thể loại phim (Bổ sung mới)
app.delete('/api/genres/:id', (req, res) => {
    const sql = 'DELETE FROM Genres WHERE id = ?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy thể loại để xóa!' });
        res.status(200).json({ message: 'Xóa thể loại thành công!' });
    });
});


// 3.MODULE: MOVIE_GENRES (BẢNG TRUNG GIAN PHIM - THỂ LOẠI)

// 1. [GET] Xem toàn bộ dữ liệu bảng trung gian
app.get('/api/movie-genres', (req, res) => {
    const sql = 'SELECT * FROM Movie_Genres';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// 2. [POST] Thêm MỘT thể loại mới cho phim (Dùng để thêm lẻ tẻ)
app.post('/api/movie-genres', (req, res) => {
    const { movie_id, genre_id } = req.body;
    if (!movie_id || !genre_id) return res.status(400).json({ error: 'Thiếu movie_id hoặc genre_id' });

    const sql = 'INSERT INTO Movie_Genres (movie_id, genre_id) VALUES (?, ?)';
    db.query(sql, [movie_id, genre_id], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Phim đã có thể loại này!' });
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Thêm thể loại cho phim thành công!' });
    });
});

// 3. [PUT] CẬP NHẬT HÀNG LOẠT thể loại của 1 phim (Ghi đè bằng danh sách mới)
app.put('/api/movie-genres/:movieId', (req, res) => {
    const movieId = req.params.movieId;
    const { genre_ids } = req.body; // Lấy mảng [1, 2, 5] từ người dùng

    if (!Array.isArray(genre_ids)) {
        return res.status(400).json({ error: 'genre_ids phải là một mảng (ví dụ: [1, 2])!' });
    }

    // Bước 1: Xóa sạch thể loại cũ của phim này
    db.query('DELETE FROM Movie_Genres WHERE movie_id = ?', [movieId], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        if (genre_ids.length === 0) {
            return res.status(200).json({ message: 'Đã xóa tất cả thể loại của phim!' });
        }

        // Bước 2: Tạo mảng 2 chiều và chèn mảng mới vào
        const values = genre_ids.map(genre_id => [movieId, genre_id]);
        const sqlInsert = 'INSERT INTO Movie_Genres (movie_id, genre_id) VALUES ?';
        
        db.query(sqlInsert, [values], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.status(200).json({ message: 'Cập nhật danh sách thể loại thành công!' });
        });
    });
});

// 4. [DELETE] Xóa MỘT thể loại khỏi phim
app.delete('/api/movie-genres/:movieId/:genreId', (req, res) => {
    const sql = 'DELETE FROM Movie_Genres WHERE movie_id = ? AND genre_id = ?';
    db.query(sql, [req.params.movieId, req.params.genreId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json({ message: 'Đã gỡ bỏ thể loại khỏi phim này!' });
    });
});


// 4. CÁC API VỀ COMMENTS (ĐỦ CRUD)

// [GET] LẤY TẤT CẢ BÌNH LUẬN TRÊN HỆ THỐNG (DÀNH CHO ADMIN)
app.get('/api/admin/comments', (req, res) => {
    const sql = `
        SELECT c.*, u.username, m.title AS movie_title
        FROM Comments c
        JOIN Users u ON c.user_id = u.id
        JOIN Movies m ON c.movie_id = m.id
        ORDER BY c.created_at DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// 1. [GET] Lấy danh sách bình luận của một bộ phim (Kèm tên người dùng)
app.get('/api/movies/:movieId/comments', (req, res) => {
    const sql = `
        SELECT c.*, u.username 
        FROM Comments c
        JOIN Users u ON c.user_id = u.id
        WHERE c.movie_id = ?
        ORDER BY c.created_at DESC
    `;
    db.query(sql, [req.params.movieId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// 2. [POST] Người dùng viết bình luận mới
app.post('/api/comments', (req, res) => {
    const { user_id, movie_id, content } = req.body;
    if (!user_id || !movie_id || !content.trim()) {
        return res.status(400).json({ error: 'Vui lòng cung cấp đủ thông tin và nội dung bình luận!' });
    }

    const sql = 'INSERT INTO Comments (user_id, movie_id, content) VALUES (?, ?, ?)';
    db.query(sql, [user_id, movie_id, content], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Đăng bình luận thành công!', commentId: results.insertId });
    });
});

// 3. [PUT] Chỉnh sửa nội dung bình luận theo ID
app.put('/api/comments/:id', (req, res) => {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: 'Nội dung bình luận không được để trống!' });

    const sql = 'UPDATE Comments SET content = ? WHERE id = ?';
    db.query(sql, [content, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy bình luận để sửa!' });
        res.status(200).json({ message: 'Cập nhật bình luận thành công!' });
    });
});

// 4. [DELETE] Xóa bình luận theo ID
app.delete('/api/comments/:id', (req, res) => {
    const sql = 'DELETE FROM Comments WHERE id = ?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy bình luận để xóa!' });
        res.status(200).json({ message: 'Xóa bình luận thành công!' });
    });
});



// 5. CÁC API VỀ RATINGS (ĐỦ CRUD)

// [GET] LẤY TẤT CẢ ĐÁNH GIÁ TRÊN HỆ THỐNG (DÀNH CHO ADMIN)
app.get('/api/admin/ratings', (req, res) => {
    const sql = `
        SELECT r.*, u.username, u.email, m.title AS movie_title
        FROM Ratings r
        JOIN Users u ON r.user_id = u.id
        JOIN Movies m ON r.movie_id = m.id
        ORDER BY r.created_at DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// 1. [GET] Lấy điểm đánh giá trung bình và tổng số lượt đánh giá của một bộ phim
app.get('/api/movies/:movieId/ratings', (req, res) => {
    const sql = `
        SELECT 
            IFNULL(AVG(score), 0) AS average_score, 
            COUNT(id) AS total_ratings 
        FROM Ratings 
        WHERE movie_id = ?
    `;
    db.query(sql, [req.params.movieId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results[0]);
    });
});

// 2. [POST] Gửi điểm đánh giá mới (Từ 1 đến 5 sao)
app.post('/api/ratings', (req, res) => {
    const { user_id, movie_id, score } = req.body;
    if (!user_id || !movie_id || !score) return res.status(400).json({ error: 'Thiếu thông tin đánh giá!' });
    if (score < 1 || score > 5) return res.status(400).json({ error: 'Số sao đánh giá phải từ 1 đến 5!' });

    const sql = 'INSERT INTO Ratings (user_id, movie_id, score) VALUES (?, ?, ?)';
    db.query(sql, [user_id, movie_id, score], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Bạn đã đánh giá phim này rồi! Vui lòng dùng tính năng sửa.' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Đánh giá phim thành công!', ratingId: results.insertId });
    });
});

// 3. [PUT] Thay đổi số sao đã đánh giá theo ID
app.put('/api/ratings/:id', (req, res) => {
    const { score } = req.body;
    if (!score || score < 1 || score > 5) return res.status(400).json({ error: 'Số sao không hợp lệ!' });

    const sql = 'UPDATE Ratings SET score = ? WHERE id = ?';
    db.query(sql, [score, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy bản đánh giá để cập nhật!' });
        res.status(200).json({ message: 'Cập nhật điểm đánh giá thành công!' });
    });
});

// 4. [DELETE] Hủy/Xóa điểm đánh giá theo ID
app.delete('/api/ratings/:id', (req, res) => {
    const sql = 'DELETE FROM Ratings WHERE id = ?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy bản đánh giá để xóa!' });
        res.status(200).json({ message: 'Xóa đánh giá thành công!' });
    });
});




// 6. MODULE: WATCHLISTS (THƯ VIỆN / DANH SÁCH XEM SAU)


// 1. [GET] Lấy danh sách phim trong Thư viện của 1 User (Kèm thông tin phim)
app.get('/api/users/:userId/watchlists', (req, res) => {
    const sql = `
        SELECT w.id AS watchlist_id, w.created_at, m.*
        FROM Watchlists w
        JOIN Movies m ON w.movie_id = m.id
        WHERE w.user_id = ?
        ORDER BY w.created_at DESC
    `;
    db.query(sql, [req.params.userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// 2. [POST] Thêm một bộ phim vào Thư viện
app.post('/api/watchlists', (req, res) => {
    const { user_id, movie_id } = req.body;
    if (!user_id || !movie_id) return res.status(400).json({ error: 'Thiếu user_id hoặc movie_id' });

    const sql = 'INSERT INTO Watchlists (user_id, movie_id) VALUES (?, ?)';
    db.query(sql, [user_id, movie_id], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Phim này đã có trong thư viện của bạn!' });
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Đã thêm phim vào thư viện!' });
    });
});

// 3. [PUT] Cập nhật mục Thư viện (Ví dụ: Đổi sang lưu bộ phim khác cho đủ bộ CRUD)
app.put('/api/watchlists/:id', (req, res) => {
    const { new_movie_id } = req.body;
    if (!new_movie_id) return res.status(400).json({ error: 'Vui lòng cung cấp new_movie_id' });

    const sql = 'UPDATE Watchlists SET movie_id = ? WHERE id = ?';
    db.query(sql, [new_movie_id, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy mục này để sửa!' });
        res.status(200).json({ message: 'Đã cập nhật thư viện thành công!' });
    });
});

// 4. [DELETE] Xóa phim khỏi Thư viện (Hủy lưu)
app.delete('/api/users/:userId/watchlists/:movieId', (req, res) => {
    const sql = 'DELETE FROM Watchlists WHERE user_id = ? AND movie_id = ?';
    db.query(sql, [req.params.userId, req.params.movieId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Phim này không có trong thư viện!' });
        res.status(200).json({ message: 'Đã xóa khỏi thư viện!' });
    });
});


// 7. MODULE: HISTORIES (LỊCH SỬ XEM PHIM & TIẾN TRÌNH)

// [GET] Lấy Lịch sử xem phim của 1 User (Những phim mới xem nhất sẽ lên đầu) - Kèm thông tin phim và tập phim nếu có
app.get('/api/users/:userId/histories', (req, res) => {
    const sql = `
        SELECT h.*, m.title AS movie_title, m.poster_url, e.title AS episode_title
        FROM Histories h
        JOIN Movies m ON h.movie_id = m.id
        LEFT JOIN Episodes e ON h.episode_id = e.id
        WHERE h.user_id = ?
        ORDER BY h.updated_at DESC
    `;
    db.query(sql, [req.params.userId], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});


// // 1. [GET] Lấy Lịch sử xem phim của 1 User (Những phim mới xem nhất sẽ lên đầu)
// app.get('/api/users/:userId/histories', (req, res) => {
//     const sql = `
//         SELECT h.id AS history_id, h.progress, h.updated_at, m.*
//         FROM Histories h
//         JOIN Movies m ON h.movie_id = m.id
//         WHERE h.user_id = ?
//         ORDER BY h.updated_at DESC
//     `;
//     db.query(sql, [req.params.userId], (err, results) => {
//         if (err) return res.status(500).json({ error: err.message });
//         res.status(200).json(results);
//     });
// });

app.post('/api/histories', (req, res) => {
    // 1. Thêm episode_id vào danh sách dữ liệu nhận từ App
    const { user_id, movie_id, episode_id, progress } = req.body;

    if (!user_id || !movie_id || progress === undefined) {
        return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    // 2. Thêm episode_id vào câu lệnh SQL
    // Lưu ý: Đảm bảo bảng Histories của bạn đã có cột episode_id nhé!
    const sql = `
        INSERT INTO Histories (user_id, movie_id, episode_id, progress) 
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            progress = VALUES(progress),
            episode_id = VALUES(episode_id) 
    `;
    
    db.query(sql, [user_id, movie_id, episode_id, progress], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json({ message: 'Đã lưu tiến trình và tập phim thành công!' });
    });
});

// 3. [PUT] Cập nhật % tiến trình xem phim (Dùng khi user đang xem phim dở dang)
app.put('/api/users/:userId/histories/:movieId', (req, res) => {
    const { progress } = req.body;
    if (progress === undefined || progress < 0 || progress > 100) {
        return res.status(400).json({ error: 'Phần trăm tiến trình (progress) không hợp lệ!' });
    }

    const sql = 'UPDATE Histories SET progress = ? WHERE user_id = ? AND movie_id = ?';
    db.query(sql, [progress, req.params.userId, req.params.movieId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy lịch sử để cập nhật!' });
        res.status(200).json({ message: 'Đã cập nhật tiến trình xem!' });
    });
});

// 4. [DELETE] Xóa phim khỏi Lịch sử (Dành cho chức năng "Ẩn khỏi lịch sử xem")
app.delete('/api/users/:userId/histories/:movieId', (req, res) => {
    const sql = 'DELETE FROM Histories WHERE user_id = ? AND movie_id = ?';
    db.query(sql, [req.params.userId, req.params.movieId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) return res.status(404).json({ error: 'Không tìm thấy lịch sử để xóa!' });
        res.status(200).json({ message: 'Đã xóa khỏi lịch sử xem!' });
    });
});



// QUẢN LÝ NGƯỜI DÙNG (USERS API) - ĐẦY ĐỦ CRUD


// 1.5. LẤY DANH SÁCH TẤT CẢ TÀI KHOẢN (GET ALL) - DÀNH CHO ADMIN
app.get('/api/users', (req, res) => {
  const query = 'SELECT id, username, email, role FROM users ORDER BY id DESC';
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: "Lỗi Server Database" });
    res.status(200).json(results);
  });
});

// 1. LẤY THÔNG TIN TÀI KHOẢN VÀ KIỂM TRA HẠN VIP (GET)
app.get('/api/users/:id', (req, res) => {
  // Bổ sung lấy thêm cột vip_expiration
  const query = 'SELECT id, username, email, role, vip_expiration FROM users WHERE id = ?';
  
  db.query(query, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: "Lỗi Server Database" });
    if (results.length === 0) return res.status(404).json({ message: "Không tìm thấy user" });
    
    let user = results[0];

    // KIỂM TRA TỰ ĐỘNG HẠ CẤP VIP
    // Nếu đang là VIP, có ngày hết hạn, và ngày hết hạn nhỏ hơn thời điểm hiện tại (đã quá hạn)
    if (user.role === 'vip' && user.vip_expiration && new Date(user.vip_expiration) < new Date()) {
      
      // 1. Âm thầm chạy lệnh tước quyền trong Database
      db.query("UPDATE users SET role = 'user', vip_expiration = NULL WHERE id = ?", [user.id]);
      
      // 2. Chỉnh sửa ngay gói dữ liệu hiện tại chuẩn bị gửi về cho App
      user.role = 'user';
      user.vip_expiration = null;
      console.log(`[Hệ thống] Đã tự động hạ cấp tài khoản ID ${user.id} vì hết hạn VIP.`);
    }

    res.status(200).json(user);
  });
});

// // 2. TẠO TÀI KHOẢN MỚI (POST) 
// // (Ghi chú: Nếu trên cùng bạn đã có app.post('/api/register') thì giữ nguyên cái cũ của bạn nhé, đây là form chuẩn)
// app.post('/api/users', (req, res) => {
//   const { username, password, email } = req.body;
//   const query = 'INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, "user")';
//   db.query(query, [username, password, email], (err, results) => {
//     if (err) return res.status(500).json({ message: "Lỗi tạo tài khoản" });
//     res.status(201).json({ message: "Tạo tài khoản thành công", id: results.insertId });
//   });
// });

// 3. CẬP NHẬT TÀI KHOẢN - NÂNG CẤP VIP (PUT)
app.put('/api/users/:id', (req, res) => {
  const userId = req.params.id;
  const { role } = req.body; 

  if (!role) {
    return res.status(400).json({ message: "Thiếu thông tin quyền (role)" });
  }

  let query;
  let queryParams;

  // Nếu là nạp VIP -> Cập nhật role và cộng thêm 1 tháng vào vip_expiration
  if (role === 'vip') {
    query = "UPDATE users SET role = 'vip', vip_expiration = DATE_ADD(NOW(), INTERVAL 1 MONTH) WHERE id = ?";
    queryParams = [userId];
  } 
  // Nếu là hạ cấp hoặc đổi sang role khác -> Reset ngày hết hạn
  else {
    query = "UPDATE users SET role = ?, vip_expiration = NULL WHERE id = ?";
    queryParams = [role, userId];
  }
  
  db.query(query, queryParams, (err, results) => {
    if (err) {
      console.error("Lỗi cập nhật quyền:", err);
      return res.status(500).json({ message: "Lỗi hệ thống khi cập nhật" });
    }
    
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy người dùng này" });
    }
    
    // TỰ ĐỘNG GHI NHẬN DOANH THU VÀO BẢNG TRANSACTIONS KHI NÂNG CẤP VIP THÀNH CÔNG
    if (role === 'vip') {
      const logTransactionQuery = "INSERT INTO transactions (user_id, amount) VALUES (?, 99000)";
      db.query(logTransactionQuery, [userId], (txErr) => {
        if (txErr) {
          // Chỉ log lỗi ra console để kiểm tra chứ không làm gián đoạn phản hồi của client
          console.error("Lỗi ngầm khi ghi nhận lịch sử giao dịch:", txErr);
        } else {
          console.log(`[Hệ thống] Đã ghi nhận 1 giao dịch mới 99.000đ từ User ID: ${userId}`);
        }
      });
    }
    
    res.status(200).json({ 
      message: role === 'vip' ? "Nâng cấp tài khoản VIP 1 tháng thành công!" : "Cập nhật quyền thành công!", 
      role: role 
    });
  });
});
// 4. XÓA TÀI KHOẢN "TRẢM THẢO TRỪ CĂN" (DELETE)
app.delete('/api/users/:id', (req, res) => {
  const userId = req.params.id;

  // Xóa sạch rác của user này ở các bảng phụ trước khi xóa tài khoản
  db.query('DELETE FROM watchlists WHERE user_id = ?', [userId], () => {
    db.query('DELETE FROM histories WHERE user_id = ?', [userId], () => {
      db.query('DELETE FROM ratings WHERE user_id = ?', [userId], () => {
        db.query('DELETE FROM comments WHERE user_id = ?', [userId], () => {
            
          // BƯỚC CUỐI: Xóa tài khoản chính
          const query = 'DELETE FROM users WHERE id = ?';
          db.query(query, [userId], (err, results) => {
            if (err) return res.status(500).json({ message: "Lỗi Server khi xóa user" });
            if (results.affectedRows === 0) return res.status(404).json({ message: "Không tìm thấy user" });
            res.status(200).json({ message: "Đã xóa sạch tài khoản và dữ liệu liên quan!" });
          });

        });
      });
    });
  });
});




//Đăng ký tài khoản
app.post('/api/users/register', (req, res) => {
    const { username, password, email } = req.body;
    if (!username || !password || !email) return res.status(400).json({ error: 'Vui lòng nhập đủ thông tin!' });

    const sql = 'INSERT INTO Users (username, password, email) VALUES (?, ?, ?)';
    db.query(sql, [username, password, email], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email này đã được sử dụng!' });
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Đăng ký tài khoản thành công!' });
    });
});

// Đăng nhập (Đã nâng cấp JWT)
app.post('/api/users/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Vui lòng nhập email và mật khẩu!' });

    const sql = 'SELECT id, username, email, role FROM Users WHERE email = ? AND password = ?';
    
    db.query(sql, [email, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length > 0) {
            const user = results[0];
            
            // TẠO THẺ TOKEN (Chứa id và role của người dùng, có hạn sử dụng 1 ngày)
            const token = jwt.sign(
              { id: user.id, role: user.role }, 
              SECRET_KEY, 
              { expiresIn: '24h' }
            );

            // Trả về cả user và token
            res.status(200).json({ 
              message: 'Đăng nhập thành công!', 
              user: user,
              token: token 
            });
        } else {
            res.status(401).json({ error: 'Sai email hoặc mật khẩu!' });
        }
    });
});



// [GET] Thống kê Doanh thu cho Admin
app.get('/api/admin/revenue', (req, res) => {
  const queryTotal = "SELECT SUM(amount) as totalRevenue FROM transactions";
  const queryMonthly = "SELECT SUM(amount) as monthlyRevenue FROM transactions WHERE MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())";
  const queryActive = "SELECT COUNT(*) as activePackages FROM users WHERE role = 'vip' AND vip_expiration > NOW()";
  
  // Nối bảng transactions và users để lấy tên, email và ngày tháng
  const queryRecent = `
    SELECT t.id, u.username as name, u.email, t.created_at as startDate, 
           DATE_ADD(t.created_at, INTERVAL 1 MONTH) as endDate 
    FROM transactions t 
    JOIN users u ON t.user_id = u.id 
    ORDER BY t.created_at DESC 
    LIMIT 10
  `;

  // Chạy lồng các truy vấn (Trong dự án thực tế lớn sẽ dùng Promise.all để tối ưu)
  db.query(queryTotal, (err, totalRes) => {
    db.query(queryMonthly, (err, monthlyRes) => {
      db.query(queryActive, (err, activeRes) => {
        db.query(queryRecent, (err, recentRes) => {
          res.json({
            totalRevenue: totalRes[0].totalRevenue || 0,
            monthlyRevenue: monthlyRes[0].monthlyRevenue || 0,
            activePackages: activeRes[0].activePackages || 0,
            recentTransactions: recentRes // Mảng danh sách
          });
        });
      });
    });
  });
});


// THỐNG KÊ TỔNG QUAN (DASHBOARD API)


app.get('/api/admin/stats', (req, res) => {
    const sql = `
        SELECT 
            (SELECT COUNT(*) FROM Movies) AS total_movies,
            (SELECT COUNT(*) FROM Users) AS total_users,
            (SELECT COUNT(*) FROM Users WHERE role = 'vip') AS total_vips,
            (SELECT COUNT(*) FROM Episodes) AS total_episodes,
            (SELECT COUNT(*) FROM Comments) AS total_comments,
            (SELECT COUNT(*) FROM Ratings) AS total_ratings,
            /* Đã sửa: Lấy tổng doanh thu thật từ bảng giao dịch */
            (SELECT COALESCE(SUM(amount), 0) FROM transactions) AS total_revenue
    `;
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error("Lỗi lấy thống kê:", err);
            return res.status(500).json({ error: 'Lỗi Database khi lấy thống kê' });
        }
        res.status(200).json(results[0]);
    });
});
//server
var server = app.listen(3000, function ()
{
var host = server.address().name ? server.address().name : 'localhost';
var port = server.address().port
console.log("Example app listening at http://%s:%s", host, port)
})