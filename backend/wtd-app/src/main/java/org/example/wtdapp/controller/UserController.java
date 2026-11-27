package org.example.wtdapp.controller;

import org.example.wtdapp.entity.User;
import org.example.wtdapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @GetMapping
    public List<User> obtenerTodos() {
        return userRepository.findAll();
    }

    @GetMapping("/{id}")
    public User obtenerPorId(@PathVariable Long id) {
        return userRepository.findById(id).orElse(null);
    }

    @PostMapping
    public User crearUsuario(@RequestBody User user) {
        return userRepository.save(user);
    }

    /* Login básico: compara la contraseña recibida contra el hash
       guardado. No arma sesión ni token — el frontend, si da ok, guarda
       el usuario en localStorage como ya hacía antes. */
    @PostMapping("/{id}/login")
    public ResponseEntity<?> login(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id).orElse(null);
        String password = body.get("password");

        if (user == null || password == null || !passwordEncoder.matches(password, user.getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("error", "Contraseña incorrecta"));
        }
        return ResponseEntity.ok(user);
    }

    /* Cambiar el nombre del perfil (desde Ajustes). */
    @PutMapping("/{id}/profile")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        String nombre = body.get("nombre");
        if (nombre == null || nombre.isBlank()) return ResponseEntity.badRequest().body(Map.of("error", "Falta el nombre"));

        user.setNombre(nombre.trim());
        return ResponseEntity.ok(userRepository.save(user));
    }

    /* Cambiar la contraseña: pide la actual para confirmar identidad. */
    @PutMapping("/{id}/password")
    public ResponseEntity<?> updatePassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        String current = body.get("currentPassword");
        String next = body.get("newPassword");

        if (current == null || !passwordEncoder.matches(current, user.getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("error", "La contraseña actual no es correcta"));
        }
        if (next == null || next.length() < 4) {
            return ResponseEntity.badRequest().body(Map.of("error", "La contraseña nueva tiene que tener al menos 4 caracteres"));
        }

        user.setPasswordHash(passwordEncoder.encode(next));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("ok", true));
    }
}
