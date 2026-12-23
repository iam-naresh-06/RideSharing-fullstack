package com.example.springapp.service;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FileStorageServiceTest {

    private final FileStorageService fileStorageService = new FileStorageService();

    @Test
    void storesAllowedImageWithGeneratedName() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file", "license.png", "image/png", "fake-image-bytes".getBytes()
        );

        String stored = fileStorageService.storeFile(file);

        assertTrue(stored.endsWith(".png"));
        assertNotNull(fileStorageService.loadFileAsResource(stored));

        // Clean up the test upload from the ignored uploads directory
        Path storedPath = Paths.get("uploads").toAbsolutePath().normalize().resolve(stored);
        Files.deleteIfExists(storedPath);
    }

    @Test
    void rejectsUnsupportedExtension() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "malware.exe", "application/octet-stream", "nope".getBytes()
        );

        assertThrows(IllegalArgumentException.class, () -> fileStorageService.storeFile(file));
    }

    @Test
    void rejectsPathTraversalName() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "../evil.png", "image/png", "nope".getBytes()
        );

        assertThrows(IllegalArgumentException.class, () -> fileStorageService.storeFile(file));
    }

    @Test
    void rejectsUnsupportedContentType() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "photo.png", "text/html", "<script>alert(1)</script>".getBytes()
        );

        assertThrows(IllegalArgumentException.class, () -> fileStorageService.storeFile(file));
    }
}
